"use server";

import { cookies } from "next/headers";
import { getShown } from "@/lib/catalog-data";
import { grade, livePaper, practicePaper, publicPaper, solutionOf } from "@/lib/papers";
import { findLive, findQuestion, tables } from "@/lib/store";
import { cleanPhone, closeStudentSession, currentStudent, GUEST } from "@/lib/student";
import type { Paper, Result, Solution, TestRef } from "@/types";

export type ProfileState = { error?: string; done?: string };

export async function saveProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const student = await currentStudent();
  if (!student) return { error: "Your login has ended. Log in again." };
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, 60);
  const phone = cleanPhone(String(form.get("phone") ?? ""));
  const target = String(form.get("target") ?? "");
  if (name.length < 2) return { error: "Enter your full name." };
  if (!phone) return { error: "Enter a 10-digit mobile number, such as 98765 43210." };
  // An exam that left the website can stay in the profile until the student picks another one.
  if (target !== student.target && !(await getShown()).exams.some((e) => e.slug === target)) return { error: "Choose the exam you are preparing for." };
  await tables.students().updateOne({ _id: student.id }, { $set: { name, phone, target } });
  if ((await cookies()).has(GUEST)) (await cookies()).delete(GUEST);
  return { done: "Your profile is saved." };
}

export async function logoutStudent(everywhere: boolean) {
  await closeStudentSession(everywhere === true);
}

type Fail = { ok: false; error: string };
export type SavedResult =
  | { ok: true; name: string; attemptId: string; paper: Paper; answers: Record<string, number>; result: Result; usedMs: number; at: number }
  | Fail;

/** The newest result of a test, for a device where the student did not take it. */
export async function openResult(ref: TestRef): Promise<SavedResult> {
  const student = await currentStudent();
  if (!student) return { ok: false, error: "Log in to open this result." };
  const id = String(ref.id);
  const own = `${id}:${student.id}`;
  const live = ref.kind === "live" ? await findLive(id) : null;
  const [record, attempt, paper] = await Promise.all([
    tables.records().find({ studentId: student.id, "test.kind": ref.kind, "test.id": id, review: true }).sort({ at: -1 }).limit(1).next(),
    live ? tables.attempts().findOne({ _id: own }) : null,
    ref.kind === "practice" ? practicePaper(id, { hidden: true }) : live && livePaper(live),
  ]);
  const answers = ref.kind === "live" ? attempt?.submittedAt && (attempt.answers ?? {}) : record?.answers;
  if (!paper || !record || !answers) return { ok: false, error: "This result is not in your account." };
  const result = { ...grade(paper, answers, !live || Date.now() >= live.endAt), late: attempt?.late };
  return { ok: true, name: attempt?.name ?? student.name, attemptId: own, paper: publicPaper(paper), answers, result, usedMs: record.usedMs, at: record.at };
}

/** Checks one answer on the My mistakes page. A question that is answered correctly leaves the list. */
export async function checkMistake(questionId: string, option: number): Promise<({ ok: true; correct: boolean } & Solution) | Fail> {
  const student = await currentStudent();
  if (!student) return { ok: false, error: "Your login has ended. Log in again." };
  const _id = `${student.id}:${questionId}`;
  const [mistake, question] = await Promise.all([tables.mistakes().findOne({ _id }), findQuestion(questionId)]);
  if (!mistake || !question) return { ok: false, error: "This question is no longer in your list." };
  const correct = option === question.answer;
  if (correct) await tables.mistakes().deleteOne({ _id });
  return { ok: true, correct, ...solutionOf(question) };
}
