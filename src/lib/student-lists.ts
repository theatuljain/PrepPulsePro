import "server-only";
import type { AnyBulkWriteOperation } from "mongodb";
import type { Change, Mistake, SavedQuestion, Student, StudentLists, TestRecord, TestRef } from "@/types";
import { cleanAnswers, grade, livePaper, practicePaper } from "./papers";
import { findLive, tables } from "./store";

/** The most saved tests and questions of one student. */
const LIMIT = 2000;
export const HISTORY = 300;

const safeId = (value: unknown): value is string => typeof value === "string" && /^[\w.-]{1,120}$/.test(value);
const isRef = (ref?: TestRef): ref is TestRef => !!ref && (ref.kind === "practice" || ref.kind === "live") && safeId(ref.id);
const amount = (value: unknown) => (Number.isFinite(value) ? Math.min(Math.max(Number(value), -1e9), 1e9) : 0);
const whole = (value: unknown) => Math.max(Math.round(amount(value)), 0);
/** A computer with a wrong clock cannot put something in the future. */
const time = (value: unknown) => (Number.isFinite(value) && Number(value) > 0 ? Math.min(Number(value), Date.now()) : Date.now());

export async function studentLists(studentId: string): Promise<StudentLists> {
  const [records, saved] = await Promise.all([
    tables.records().find({ studentId }).sort({ at: -1 }).limit(HISTORY).project<TestRecord>({ _id: 0, studentId: 0, answers: 0 }).toArray(),
    tables.saved().find({ studentId }).sort({ savedAt: -1 }).toArray(),
  ]);
  return {
    history: records,
    tests: saved.filter((s) => s.list === "tests").map(({ id, savedAt }) => ({ id, savedAt })),
    questions: saved.flatMap((s) => s.question ?? []),
  };
}

async function changeSaved(studentId: string, changes: Extract<Change, { list: "tests" | "questions" }>[]) {
  const valid = changes.filter((c) => safeId(c.id) && (c.list === "tests" || (safeId(c.exam) && safeId(c.stage) && isRef(c.test))));
  if (valid.length === 0) return;
  const wanted = valid.flatMap((c) => (c.list === "questions" && c.savedAt ? c.id : []));
  const [rows, count] = await Promise.all([
    wanted.length ? tables.questions().find({ _id: { $in: wanted } }).toArray() : [],
    tables.saved().countDocuments({ studentId }),
  ]);
  const byId = new Map(rows.map((q) => [q.id, q]));
  type Row = { _id: string; studentId: string; list: "tests" | "questions"; savedAt: number; id: string; question?: SavedQuestion };
  const steps = valid.flatMap((c): AnyBulkWriteOperation<Row>[] => {
    const _id = c.list === "tests" ? `${studentId}:tests:${c.id}` : `${studentId}:questions:${c.exam}.${c.stage}.${c.id}`;
    if (!c.savedAt) return [{ deleteOne: { filter: { _id } } }];
    if (count >= LIMIT) return [];
    const savedAt = time(c.savedAt);
    const set = { studentId, list: c.list, id: c.id, savedAt };
    if (c.list === "tests") return [{ updateOne: { filter: { _id }, update: { $set: set }, upsert: true } }];
    // The text comes from the question bank, never from the browser.
    const q = byId.get(c.id);
    if (!q) return [];
    const hindi = c.lang === "hi" && q.hi;
    const question: SavedQuestion = {
      id: q.id, text: hindi ? hindi.text : q.text, options: hindi ? hindi.options : q.options, lang: hindi ? "hi" : undefined,
      image: q.image, optionImages: q.optionImages,
      exam: c.exam, stage: c.stage, test: { kind: c.test.kind, id: c.test.id }, source: String(c.source).slice(0, 200), savedAt,
    };
    return [{ updateOne: { filter: { _id }, update: { $set: { ...set, question } }, upsert: true } }];
  });
  if (steps.length) await tables.saved().bulkWrite(steps);
}

/** Keeps the questions to practise again: wrong ones are added, and correct ones are taken away. */
async function updateMistakes(studentId: string, record: TestRecord, sections: { key: string; questions: { id: string; answer: number }[] }[], answers: Record<string, number>) {
  const steps = sections.flatMap((s) =>
    s.questions.flatMap((q): AnyBulkWriteOperation<Mistake & { _id: string }>[] => {
      if (answers[q.id] === undefined) return [];
      const _id = `${studentId}:${q.id}`;
      if (answers[q.id] === q.answer) return [{ deleteOne: { filter: { _id } } }];
      const row = { studentId, questionId: q.id, exam: record.exam, stage: record.stage, subject: s.key, source: record.title, at: record.at };
      return [{ updateOne: { filter: { _id }, update: { $set: row }, upsert: true } }];
    }),
  );
  if (steps.length) await tables.mistakes().bulkWrite(steps, { ordered: false });
}

async function keepRecord(studentId: string, input: TestRecord, given?: Record<string, number>) {
  if (!input || !isRef(input.test) || !safeId(input.id)) return;
  const test = { kind: input.test.kind, id: input.test.id };
  const at = time(input.at);
  const usedMs = Math.max(amount(input.usedMs), 0);
  let paper = null;
  let answers = given && cleanAnswers(given);
  if (test.kind === "practice") {
    paper = answers ? await practicePaper(test.id, { hidden: true }) : null;
  } else {
    // The score of a live exam comes only from what was submitted.
    const [live, attempt] = await Promise.all([findLive(test.id), tables.attempts().findOne({ _id: `${test.id}:${studentId}` })]);
    paper = live && attempt?.submittedAt ? await livePaper(live) : null;
    answers = attempt?.answers;
  }
  let record: TestRecord;
  if (paper && answers) {
    const { score, max, correct, wrong, unattempted, sections } = grade(paper, answers, false);
    record = {
      id: input.id, test, title: paper.meta.title, exam: paper.meta.exam!, stage: paper.meta.stage!,
      score, max, correct, wrong, unattempted, sections, usedMs, at, review: true,
    };
  } else {
    // An older test of this browser. Its answers are gone, so only the numbers can be kept.
    record = {
      id: input.id, test, title: String(input.title).slice(0, 200),
      exam: String(input.exam).slice(0, 60), stage: String(input.stage).slice(0, 60),
      score: amount(input.score), max: Math.max(amount(input.max), 1), correct: whole(input.correct), wrong: whole(input.wrong), unattempted: whole(input.unattempted),
      sections: (Array.isArray(input.sections) ? input.sections : []).slice(0, 12).map((s) => ({
        name: String(s?.name).slice(0, 80), total: whole(s?.total), correct: whole(s?.correct), wrong: whole(s?.wrong), score: amount(s?.score),
      })),
      usedMs, at,
    };
  }
  const kept = await tables.records().updateOne(
    { _id: `${studentId}:${input.id}` },
    { $setOnInsert: { ...record, studentId, ...(paper && test.kind === "practice" && { answers }) } },
    { upsert: true },
  );
  if (kept.upsertedCount && paper && answers && test.kind === "practice") await updateMistakes(studentId, record, paper.sections, answers);
}

/** Writes changes from the browser in the order they were made, and gives back the new number of the lists. */
export async function applyChanges(student: Student, changes: Change[]) {
  await changeSaved(student.id, changes.filter((c) => c?.list === "tests" || c?.list === "questions"));
  for (const c of changes) if (c?.list === "history") await keepRecord(student.id, c.record, c.answers);
  const after = await tables.students().findOneAndUpdate({ _id: student.id }, { $inc: { rev: 1 } }, { returnDocument: "after" });
  return after?.rev ?? 0;
}
