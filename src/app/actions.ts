"use server";

import { randomUUID } from "node:crypto";
import type { Collection, Filter } from "mongodb";
import { cookies } from "next/headers";
import { cleanAnswers, grade, livePaper, practicePaper, publicPaper, solutionOf } from "@/lib/papers";
import { reportReasons } from "@/lib/report-reasons";
import { loginOpen } from "@/lib/site";
import { findLive, findQuestion, tables } from "@/lib/store";
import { cookieOptions, currentStudent, GUEST } from "@/lib/student";
import type { Attempt, LiveExam, Paper, PracticeAttempt, Ranking, ReportReason, Result, Solution, Student, TestRef } from "@/types";

type Fail = { ok: false; error: string };
export type StartResponse =
  | { ok: true; paper: Paper; remaining: number; attemptId?: string }
  | Fail;
export type SubmitResponse = { ok: true; result: Result; attemptId?: string } | Fail;

const GRACE = 30_000;
const fail = (error: string): Fail => ({ ok: false, error });

/** A visitor can take one practice test without a login. Returns the reason when this one is not open to them. */
async function closedFor(student: Student | null, ref: TestRef) {
  if (!loginOpen || student?.phone) return null;
  if (student) return "Complete your profile first. Add your mobile number and your exam.";
  if (ref.kind === "live") return "Log in to join the live exam.";
  const jar = await cookies();
  const used = jar.get(GUEST)?.value;
  if (used && used !== ref.id) return "Log in to take this test. Your free test without a login is used.";
  if (!used) jar.set(GUEST, ref.id, { ...cookieOptions, maxAge: 365 * 86400 });
  return null;
}

export async function startTest(ref: TestRef, name: string): Promise<StartResponse> {
  const student = await currentStudent();
  if (ref.kind === "practice") {
    const paper = await practicePaper(String(ref.id));
    if (!paper) return fail("This test does not exist.");
    const closed = await closedFor(student, ref);
    if (closed) return fail(closed);
    return { ok: true, paper: publicPaper(paper), remaining: paper.meta.minutes * 60_000 };
  }

  const closed = await closedFor(student, ref);
  if (closed) return fail(closed);
  const cleanName = student?.name ?? String(name).trim().slice(0, 60);
  if (!cleanName) return fail("Enter your name to join the live exam.");
  const live = await findLive(ref.id);
  const paper = live && (await livePaper(live));
  if (!live || !paper) return fail("This live exam was removed.");
  const now = Date.now();
  if (now < live.startAt) return fail("This live exam has not started yet.");
  if (now >= live.endAt) return fail("This live exam has ended.");
  // A student has one attempt in a live exam. Opening it on another device continues the same clock.
  const id = student ? `${live.id}:${student.id}` : randomUUID();
  const fresh = { id, liveId: live.id, studentId: student?.id, name: cleanName, startedAt: now, deadline: Math.min(now + live.minutes * 60_000, live.endAt) };
  const attempt = await tables.attempts().findOneAndUpdate({ _id: id }, { $setOnInsert: fresh }, { upsert: true, returnDocument: "after" });
  if (!attempt) return fail("The live exam could not be opened. Try again.");
  if (attempt.submittedAt) return fail("You have already submitted this live exam. Your result is in My reports.");
  if (attempt.deadline <= now) return fail("Your time for this live exam has ended.");
  return { ok: true, paper: publicPaper(paper), remaining: attempt.deadline - now, attemptId: id };
}

/** Live attempts that count for the rank: submitted, and in time. */
const ranked = (liveId: string) => ({ liveId, submittedAt: { $exists: true }, late: { $ne: true } });

async function liveResult(live: LiveExam, attempt: Attempt): Promise<Result> {
  const paper = (await livePaper(live))!;
  const result = grade(paper, attempt.answers ?? {}, Date.now() >= live.endAt);
  const [participants, better] = await Promise.all([
    tables.attempts().countDocuments(ranked(live.id)),
    tables.attempts().countDocuments({ ...ranked(live.id), score: { $gt: result.score } }),
  ]);
  return {
    ...result,
    late: attempt.late,
    participants,
    rank: attempt.late ? undefined : better + 1,
  };
}

/** Keeps the latest score of one student for ranking. A test still works if saving fails. */
async function savePractice(testId: string, title: string, name: string, result: Result, student: Student | null, attemptId?: string) {
  try {
    const score = {
      title,
      name: student?.name || name.trim().slice(0, 60) || "Student",
      score: result.score,
      max: result.max,
      submittedAt: Date.now(),
    };
    if (student) {
      const id = `${testId}:${student.id}`;
      await tables.practice().updateOne({ _id: id }, { $set: { ...score, id, testId, studentId: student.id } }, { upsert: true });
      return id;
    }
    if (attemptId) {
      const old = await tables.practice().updateOne({ _id: attemptId, testId, studentId: { $exists: false } }, { $set: score });
      if (old.matchedCount) return attemptId;
    }
    const id = randomUUID();
    await tables.practice().insertOne({ _id: id, id, testId, ...score });
    return id;
  } catch (error) {
    console.error(error);
    return undefined;
  }
}

/** The best scores of a test, and where this student stands. */
export async function getRanking(ref: TestRef, attemptId?: string): Promise<Ranking> {
  // Both kinds of attempt have the fields a ranking needs.
  const practice = ref.kind === "practice";
  const rows = (practice ? tables.practice() : tables.attempts()) as Collection<PracticeAttempt & { _id: string }>;
  const test: Filter<PracticeAttempt & { _id: string }> = practice ? { testId: String(ref.id) } : ranked(String(ref.id));
  const [participants, top, mine] = await Promise.all([
    rows.countDocuments(test),
    rows.find(test).sort({ score: -1, submittedAt: 1 }).limit(10).toArray(),
    attemptId ? rows.findOne({ ...test, _id: String(attemptId) }) : null,
  ]);
  // Equal scores share a rank.
  const rankOf = (score: number) => top.findIndex((r) => r.score === score) + 1;
  return {
    participants,
    rank: mine ? (await rows.countDocuments({ ...test, score: { $gt: mine.score } })) + 1 : undefined,
    top: top.map((r) => ({
      name: r.name,
      score: r.score,
      max: r.max,
      rank: rankOf(r.score),
      you: r.id === attemptId,
    })),
  };
}

export async function submitTest(
  ref: TestRef,
  answers: Record<string, number>,
  attemptId?: string,
  name = "",
): Promise<SubmitResponse> {
  const clean = cleanAnswers(answers);
  if (ref.kind === "practice") {
    // Hidden exams are included, so a test that was already open can still be submitted.
    const paper = await practicePaper(String(ref.id), { hidden: true });
    if (!paper) return fail("This test does not exist.");
    const result = grade(paper, clean, true);
    const saved = await savePractice(String(ref.id), `${paper.meta.title}, ${paper.meta.subtitle}`, String(name), result, await currentStudent(), attemptId && String(attemptId));
    return { ok: true, result, attemptId: saved };
  }
  const mine = { _id: String(attemptId), liveId: String(ref.id) };
  const [live, started] = await Promise.all([findLive(ref.id), tables.attempts().findOne(mine)]);
  const paper = live && (await livePaper(live));
  if (!live || !started || !paper) return fail("This live exam was removed.");
  if (!started.submittedAt) {
    const now = Date.now();
    const { score, max } = grade(paper, clean, false);
    // Only the first submission counts, even if two arrive together.
    await tables.attempts().updateOne(
      { ...mine, submittedAt: { $exists: false } },
      { $set: { answers: clean, submittedAt: now, late: now > started.deadline + GRACE, score, max } },
    );
  }
  const attempt = await tables.attempts().findOne(mine);
  if (!attempt) return fail("This live exam was removed.");
  return { ok: true, result: await liveResult(live, attempt) };
}

/** Lets a student check rank and solutions again after submitting. */
export async function refreshLiveResult(
  liveId: string,
  attemptId: string,
): Promise<SubmitResponse> {
  const [live, attempt] = await Promise.all([
    findLive(liveId),
    tables.attempts().findOne({ _id: String(attemptId), liveId: String(liveId) }),
  ]);
  if (!live || !attempt?.submittedAt) return fail("This result is no longer available.");
  return { ok: true, result: await liveResult(live, attempt) };
}

/** Sends a problem with a question to the admin. */
export async function reportQuestion(
  ref: TestRef,
  questionId: string,
  reason: ReportReason,
): Promise<{ ok: true } | Fail> {
  if (!Object.hasOwn(reportReasons, reason) || !(await findQuestion(questionId))) return fail("This question does not exist.");
  const live = ref.kind === "live" ? await findLive(ref.id) : null;
  const paper = ref.kind === "practice" ? await practicePaper(String(ref.id), { hidden: true }) : live && (await livePaper(live));
  if (!paper) return fail("This test was removed.");
  await tables.reports().updateOne(
    { _id: `${questionId}:${reason}` },
    {
      $set: { questionId: String(questionId), reason, test: `${paper.meta.title}, ${paper.meta.subtitle}`, lastAt: Date.now() },
      $inc: { count: 1 },
    },
    { upsert: true },
  );
  return { ok: true };
}

/** The answer of a saved question. Live exam answers stay hidden until the exam closes. */
export async function getSolution(
  ref: TestRef,
  questionId: string,
): Promise<({ ok: true } & Solution) | Fail> {
  const question = await findQuestion(questionId);
  if (!question) return fail("This question was removed.");
  if (ref.kind === "live") {
    const live = await findLive(ref.id);
    if (live && Date.now() < live.endAt) return fail("The answer opens after the live exam closes for everyone.");
  }
  return { ok: true, ...solutionOf(question) };
}
