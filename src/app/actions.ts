"use server";

import { randomUUID } from "node:crypto";
import { grade, livePaper, practicePaper, publicPaper } from "@/lib/papers";
import { findQuestion } from "@/lib/questions";
import { reportReasons } from "@/lib/report-reasons";
import { readDb, updateDb } from "@/lib/store";
import type { Attempt, LiveExam, Paper, Ranking, ReportReason, Result, TestRef } from "@/types";

type Fail = { ok: false; error: string };
export type StartResponse =
  | { ok: true; paper: Paper; remaining: number; attemptId?: string }
  | Fail;
export type SubmitResponse = { ok: true; result: Result; attemptId?: string } | Fail;

const GRACE = 30_000;
const fail = (error: string): Fail => ({ ok: false, error });

export async function startTest(ref: TestRef, name: string): Promise<StartResponse> {
  if (ref.kind === "practice") {
    const paper = practicePaper(String(ref.id));
    if (!paper) return fail("This test does not exist.");
    return { ok: true, paper: publicPaper(paper), remaining: paper.meta.minutes * 60_000 };
  }

  const cleanName = String(name).trim().slice(0, 60);
  if (!cleanName) return fail("Enter your name to join the live exam.");
  return updateDb((db): StartResponse => {
    const live = db.live.find((l) => l.id === ref.id);
    const paper = live && livePaper(live);
    if (!live || !paper) return fail("This live exam was removed.");
    const now = Date.now();
    if (now < live.startAt) return fail("This live exam has not started yet.");
    if (now >= live.endAt) return fail("This live exam has ended.");
    const attempt: Attempt = {
      id: randomUUID(),
      liveId: live.id,
      name: cleanName,
      startedAt: now,
      deadline: Math.min(now + live.minutes * 60_000, live.endAt),
    };
    db.attempts.push(attempt);
    return {
      ok: true,
      paper: publicPaper(paper),
      remaining: attempt.deadline - now,
      attemptId: attempt.id,
    };
  });
}

function cleanAnswers(input: Record<string, number>) {
  return Object.fromEntries(
    Object.entries(input ?? {}).filter(
      ([, v]) => Number.isInteger(v) && v >= 0 && v <= 3,
    ),
  );
}

function liveResult(live: LiveExam, attempt: Attempt, attempts: Attempt[]): Result {
  const paper = livePaper(live)!;
  const result = grade(paper, attempt.answers ?? {}, Date.now() >= live.endAt);
  const ranked = attempts.filter(
    (a) => a.liveId === live.id && a.submittedAt && !a.late,
  );
  return {
    ...result,
    late: attempt.late,
    participants: ranked.length,
    rank: attempt.late
      ? undefined
      : ranked.filter((a) => (a.score ?? 0) > result.score).length + 1,
  };
}

/** Keeps the latest score of one student for ranking. A test still works if saving fails. */
async function savePractice(testId: string, name: string, result: Result, attemptId?: string) {
  try {
    return await updateDb((db) => {
      const rows = (db.practice ??= []);
      const score = {
        name: name.trim().slice(0, 60) || "Student",
        score: result.score,
        max: result.max,
        submittedAt: Date.now(),
      };
      const old = rows.find((r) => r.id === attemptId && r.testId === testId);
      if (old) {
        Object.assign(old, score);
        return old.id;
      }
      const id = randomUUID();
      rows.push({ id, testId, ...score });
      return id;
    });
  } catch {
    return undefined;
  }
}

/** The best scores of a test, and where this student stands. */
export async function getRanking(ref: TestRef, attemptId?: string): Promise<Ranking> {
  const db = await readDb();
  const rows =
    ref.kind === "practice"
      ? (db.practice ?? []).filter((r) => r.testId === ref.id)
      : db.attempts
          .filter((a) => a.liveId === ref.id && a.submittedAt && !a.late)
          .map((a) => ({ id: a.id, name: a.name, score: a.score ?? 0, max: a.max ?? 0, submittedAt: a.submittedAt! }));
  const sorted = rows.toSorted((x, y) => y.score - x.score || x.submittedAt - y.submittedAt);
  // Equal scores share a rank.
  const rankOf = (score: number) => sorted.findIndex((r) => r.score === score) + 1;
  const mine = sorted.find((r) => r.id === attemptId);
  return {
    participants: sorted.length,
    rank: mine && rankOf(mine.score),
    top: sorted.slice(0, 10).map((r) => ({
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
    const paper = practicePaper(String(ref.id));
    if (!paper) return fail("This test does not exist.");
    const result = grade(paper, clean, true);
    const saved = await savePractice(ref.id, String(name), result, attemptId);
    return { ok: true, result, attemptId: saved };
  }
  return updateDb((db): SubmitResponse => {
    const live = db.live.find((l) => l.id === ref.id);
    const attempt = db.attempts.find((a) => a.id === attemptId && a.liveId === ref.id);
    const paper = live && livePaper(live);
    if (!live || !attempt || !paper) return fail("This live exam was removed.");
    if (!attempt.submittedAt) {
      const now = Date.now();
      const graded = grade(paper, clean, false);
      attempt.answers = clean;
      attempt.submittedAt = now;
      attempt.late = now > attempt.deadline + GRACE;
      attempt.score = graded.score;
      attempt.max = graded.max;
    }
    return { ok: true, result: liveResult(live, attempt, db.attempts) };
  });
}

/** Lets a student check rank and solutions again after submitting. */
export async function refreshLiveResult(
  liveId: string,
  attemptId: string,
): Promise<SubmitResponse> {
  const db = await readDb();
  const live = db.live.find((l) => l.id === liveId);
  const attempt = db.attempts.find((a) => a.id === attemptId && a.liveId === liveId);
  if (!live || !attempt?.submittedAt) return fail("This result is no longer available.");
  return { ok: true, result: liveResult(live, attempt, db.attempts) };
}

/** Sends a problem with a question to the admin. */
export async function reportQuestion(
  ref: TestRef,
  questionId: string,
  reason: ReportReason,
): Promise<{ ok: true } | Fail> {
  if (!Object.hasOwn(reportReasons, reason) || !findQuestion(questionId)) return fail("This question does not exist.");
  return updateDb((db): { ok: true } | Fail => {
    const live = db.live.find((l) => l.id === ref.id);
    const paper = ref.kind === "practice" ? practicePaper(String(ref.id)) : live && livePaper(live);
    if (!paper) return fail("This test was removed.");
    const rows = (db.reports ??= []);
    const latest = { test: `${paper.meta.title}, ${paper.meta.subtitle}`, lastAt: Date.now() };
    const old = rows.find((r) => r.questionId === questionId && r.reason === reason);
    if (old) Object.assign(old, latest, { count: old.count + 1 });
    else rows.push({ questionId, reason, count: 1, ...latest });
    return { ok: true };
  });
}

/** The answer of a saved question. Live exam answers stay hidden until the exam closes. */
export async function getSolution(
  ref: TestRef,
  questionId: string,
): Promise<{ ok: true; answer: number; explanation: string } | Fail> {
  const question = findQuestion(questionId);
  if (!question) return fail("This question was removed.");
  if (ref.kind === "live") {
    const live = (await readDb()).live.find((l) => l.id === ref.id);
    if (live && Date.now() < live.endAt) return fail("The answer opens after the live exam closes for everyone.");
  }
  return { ok: true, answer: question.answer, explanation: question.explanation };
}
