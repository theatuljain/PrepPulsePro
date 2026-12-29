import "server-only";
import type { BankQuestion, LiveExam, Paper, PaperMeta, Result, Solution } from "@/types";
import { categoryHref } from "./catalog";
import { getCatalog, getShown, questionsOf, questionsOfPaper } from "./catalog-data";
import { FULL_SETS, findStage, fullParts, hasSamples, pyqYears, SECTIONAL, type Exam, type Stage, type StageSubject } from "./exams";
import { pyqPartMinutes, stageTests } from "./tests";

type FullPaper = {
  meta: PaperMeta;
  sections: { key: string; name: string; questions: BankQuestion[] }[];
};

/** Takes `count` questions starting at `offset`, wrapping around the bank. */
async function pick(subject: string, count: number, offset: number) {
  const all = await questionsOf(subject);
  return Array.from({ length: Math.min(count, all.length) }, (_, i) => all[(offset + i) % all.length]);
}

async function assemble(
  exam: Exam,
  stage: Stage,
  base: Omit<PaperMeta, "exam" | "stage" | "screen" | "sections" | "marks" | "negative">,
  parts: { subject: StageSubject; count: number }[],
  offset: number,
): Promise<FullPaper> {
  const sections = await Promise.all(
    parts.map(async ({ subject, count }) => ({
      key: subject.key,
      name: subject.name,
      questions: await pick(subject.key, count, offset),
    })),
  );
  return {
    meta: {
      ...base,
      exam: exam.slug,
      stage: stage.slug,
      screen: exam.screen,
      marks: stage.marks,
      negative: stage.negative,
      sections: sections.map((s) => ({ name: s.name, count: s.questions.length })),
    },
    sections,
  };
}

/** A paper that the admin uploaded, exactly as it is in the sheet. */
async function uploadedPaper(exam: Exam, stage: Stage, id: string, subtitle: string, backHref: string): Promise<FullPaper | null> {
  const row = stage.papers.find((p) => p.id === id);
  if (!row) return null;
  const all = await questionsOfPaper(id);
  const sections = row.sections
    .map((s) => ({ ...s, questions: all.filter((q) => q.subject === s.key) }))
    .filter((s) => s.questions.length > 0);
  if (sections.length === 0) return null;
  const { sectionMinutes } = stage;
  return {
    meta: {
      exam: exam.slug,
      stage: stage.slug,
      screen: exam.screen,
      title: row.title,
      subtitle,
      minutes: row.minutes,
      sectionMinutes: sectionMinutes && sections.length > 1 && sectionMinutes * sections.length === row.minutes ? sectionMinutes : undefined,
      marks: row.marks,
      negative: row.negative,
      sections: sections.map((s) => ({ name: s.name, count: s.questions.length })),
      note: row.held && `Paper of ${row.held}.`,
      hindi: all.some((q) => q.hi) || undefined,
      backHref,
    },
    sections,
  };
}

/** Test ids look like cgl.pre.paper.1a2b3c4d for an uploaded paper, cgl.pre.full.1, cgl.pre.sectional.maths, cgl.pre.pyq.2024, cgl.pre.pyq.2024.maths */
export async function practicePaper(id: string, { hidden = false } = {}): Promise<FullPaper | null> {
  const [examSlug, stageSlug, type, value, extra, more] = id.split(".");
  const { exams } = hidden ? await getCatalog() : await getShown();
  const found = findStage(exams, examSlug, stageSlug);
  if (!found || more !== undefined || (extra !== undefined && type !== "pyq")) return null;
  const { exam, stage } = found;
  const subtitle = `${exam.name} ${stage.name} (${stage.official})`;
  const backHref = `${categoryHref(exam.category)}?exam=${exam.slug}&stage=${stage.slug}`;

  if (type === "paper") return uploadedPaper(exam, stage, value, subtitle, backHref);
  if (type !== "sectional" && !hasSamples(stage)) return null;
  if (type === "full" && FULL_SETS.some((n) => `${n}` === value)) {
    return assemble(
      exam,
      stage,
      { title: `Full mock test ${value}`, subtitle, minutes: stage.minutes, sectionMinutes: stage.sectionMinutes, backHref },
      fullParts(stage),
      (Number(value) - 1) * 7,
    );
  }
  if (type === "pyq" && pyqYears.some((y) => `${y}` === value)) {
    // A single subject has the same questions as that part of the year's full paper.
    const parts = fullParts(stage).filter((p) => extra === undefined || p.subject.key === extra);
    if (parts.length === 0) return null;
    return assemble(
      exam,
      stage,
      {
        title: extra ? `${parts[0].subject.name}, ${value} style` : `${exam.name} ${value} style paper`,
        subtitle,
        minutes: extra ? pyqPartMinutes(stage) : stage.minutes,
        sectionMinutes: extra ? undefined : stage.sectionMinutes,
        backHref,
        note: `Sample questions in the style of the ${value} exam. They are not the official questions.`,
      },
      parts,
      14 + (Number(value) - 2023) * 7,
    );
  }
  if (type === "sectional") {
    const subject = stage.subjects.find((s) => s.key === value);
    if (!subject) return null;
    return assemble(
      exam,
      stage,
      { title: `${subject.name} sectional test`, subtitle, minutes: SECTIONAL.minutes, backHref },
      [{ subject, count: SECTIONAL.questions }],
      0,
    );
  }
  return null;
}

export async function allPracticeIds() {
  const { exams } = await getShown();
  return exams.flatMap((exam) =>
    exam.stages.flatMap((stage) => {
      const { sectional, full, pyq } = stageTests(exam, stage);
      return [...sectional, ...full, ...pyq.flatMap((p) => [...p.full, ...p.sectional])].map((t) => t.id);
    }),
  );
}

/** A live exam stays open even when its exam is hidden from the website. */
export async function livePaper(live: LiveExam): Promise<FullPaper | null> {
  const found = findStage((await getCatalog()).exams, live.exam, live.stage);
  if (!found) return null;
  const { exam, stage } = found;
  return assemble(
    exam,
    stage,
    {
      title: live.title,
      subtitle: `${exam.name} ${stage.name} (${stage.official})`,
      minutes: live.minutes,
      backHref: "/live",
    },
    fullParts(stage),
    live.set * 7 - 2,
  );
}

export const solutionOf = ({ answer, explanation, explanationHi, solutionImage }: BankQuestion): Solution => ({
  answer, explanation, explanationHi, solutionImage,
});

/** Removes answers before a paper is sent to the browser. */
export function publicPaper({ meta, sections }: FullPaper): Paper {
  return {
    ...meta,
    paper: sections.map((s) => ({
      ...s,
      questions: s.questions.map(({ id, text, options, image, optionImages, hi }) => ({ id, text, options, image, optionImages, hi })),
    })),
  };
}

/** Keeps only real option numbers from what the browser sent. */
export const cleanAnswers = (input: Record<string, number>) =>
  Object.fromEntries(Object.entries(input ?? {}).filter(([, v]) => Number.isInteger(v) && v >= 0 && v <= 4));

export function grade(
  { meta, sections }: FullPaper,
  answers: Record<string, number>,
  reveal: boolean,
): Result {
  const rows = sections.map((s) => {
    let correct = 0;
    let wrong = 0;
    for (const q of s.questions) {
      const given = answers[q.id];
      if (typeof given !== "number") continue;
      if (given === q.answer) correct++;
      else wrong++;
    }
    return {
      name: s.name,
      total: s.questions.length,
      correct,
      wrong,
      score: correct * meta.marks - wrong * meta.negative,
    };
  });
  const sum = (f: (r: (typeof rows)[number]) => number) =>
    rows.reduce((t, r) => t + f(r), 0);
  const total = sum((r) => r.total);
  const correct = sum((r) => r.correct);
  const wrong = sum((r) => r.wrong);
  return {
    score: sum((r) => r.score),
    max: total * meta.marks,
    correct,
    wrong,
    unattempted: total - correct - wrong,
    sections: rows,
    solutions: reveal
      ? Object.fromEntries(
          sections.flatMap((s) =>
            s.questions.map((q) => [q.id, solutionOf(q)]),
          ),
        )
      : null,
  };
}
