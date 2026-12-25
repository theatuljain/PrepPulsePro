"use server";

import { randomUUID } from "node:crypto";
import { grade, livePaper, practicePaper, publicPaper } from "@/lib/papers";
import { readDb, updateDb } from "@/lib/store";
import type { Attempt, LiveExam, Paper, Result, TestRef } from "@/types";

type Fail = { ok: false; error: string };
export type StartResponse =
  | { ok: true; paper: Paper; remaining: number; attemptId?: string }
  | Fail;
export type SubmitResponse = { ok: true; result: Result } | Fail;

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

export async function submitTest(
  ref: TestRef,
  answers: Record<string, number>,
  attemptId?: string,
): Promise<SubmitResponse> {
  const clean = cleanAnswers(answers);
  if (ref.kind === "practice") {
    const paper = practicePaper(String(ref.id));
    if (!paper) return fail("This test does not exist.");
    return { ok: true, result: grade(paper, clean, true) };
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
