"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { removeAffairFile } from "@/lib/affairs";
import { checkPassword, closeSession, hashPassword, openSession, requireAdmin } from "@/lib/auth";
import { findStage } from "@/lib/exams";
import { readDb, updateDb } from "@/lib/store";
import { fromIstInput } from "@/lib/time";

export type FormState = { error?: string; done?: string };

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const raw = (form: FormData, name: string) => String(form.get(name) ?? "");

function credentialProblem(username: string, password: string, repeat: string) {
  if (!/^[A-Za-z0-9._@-]{4,60}$/.test(username))
    return "Use 4 or more letters, numbers, dots or dashes for the admin ID, without spaces.";
  if (password.length < 8) return "Use at least 8 characters for the password.";
  if (password.length > 200) return "Use a password shorter than 200 characters.";
  if (password !== repeat) return "The two passwords do not match.";
  return null;
}

export async function createAdmin(_: FormState, form: FormData): Promise<FormState> {
  const username = text(form, "username");
  const password = raw(form, "password");
  const problem = credentialProblem(username, password, raw(form, "repeat"));
  if (problem) return { error: problem };
  const secret = randomBytes(32).toString("hex");
  const created = await updateDb((db) => {
    if (db.admin) return false;
    db.admin = { username, ...hashPassword(password), secret };
    return true;
  });
  if (!created) return { error: "An admin account already exists. Log in instead." };
  await openSession(secret);
  redirect("/admin");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { admin } = await readDb();
  const password = raw(form, "password").slice(0, 200);
  if (
    !admin ||
    !checkPassword(password, admin.salt, admin.hash) ||
    text(form, "username") !== admin.username
  ) {
    return { error: "The admin ID or password is wrong." };
  }
  await openSession(admin.secret);
  redirect("/admin");
}

export async function logout() {
  await closeSession();
  redirect("/admin/login");
}

export async function changeAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const username = text(form, "username");
  const password = raw(form, "password");
  const problem = credentialProblem(username, password, raw(form, "repeat"));
  if (problem) return { error: problem };
  const secret = randomBytes(32).toString("hex");
  const changed = await updateDb((db) => {
    if (!db.admin || !checkPassword(raw(form, "current").slice(0, 200), db.admin.salt, db.admin.hash))
      return false;
    db.admin = { username, ...hashPassword(password), secret };
    return true;
  });
  if (!changed) return { error: "The current password is wrong." };
  await openSession(secret);
  return { done: "Login details changed. Other devices have been logged out." };
}

export async function saveLive(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const title = text(form, "title").slice(0, 100);
  const [exam, stage] = text(form, "paper").split(".");
  const set = Number(text(form, "set"));
  const minutes = Number(text(form, "minutes"));
  const startAt = fromIstInput(text(form, "startAt"));
  const endAt = fromIstInput(text(form, "endAt"));

  if (!title) return { error: "Enter a name for the live exam." };
  if (!findStage(exam, stage)) return { error: "Choose an exam." };
  if (![1, 2, 3].includes(set)) return { error: "Choose a question paper." };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300)
    return { error: "Enter a duration between 1 and 300 minutes." };
  if (Number.isNaN(startAt) || Number.isNaN(endAt))
    return { error: "Enter the opening and closing time." };
  if (endAt <= startAt) return { error: "The closing time must be after the opening time." };
  if (endAt <= Date.now()) return { error: "The closing time has already passed." };
  if (endAt - startAt < minutes * 60_000)
    return { error: `Keep the exam open for at least ${minutes} minutes, so students get the full time.` };

  const values = { title, exam, stage, set, minutes, startAt, endAt };
  const problem = await updateDb((db) => {
    if (!id) {
      db.live.push({ id: randomUUID().slice(0, 8), ...values });
      return null;
    }
    const live = db.live.find((l) => l.id === id);
    if (!live) return "This live exam was removed.";
    const paperChanged =
      live.exam !== exam || live.stage !== stage || live.set !== set || live.minutes !== minutes;
    if (paperChanged && db.attempts.some((a) => a.liveId === id))
      return "Students have already joined, so the exam, paper and duration cannot be changed.";
    Object.assign(live, values);
    return null;
  });
  if (problem) return { error: problem };
  redirect("/admin/live");
}

export async function solveReport(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  await updateDb((db) => {
    db.reports = db.reports?.filter((r) => r.questionId !== id);
  });
  redirect("/admin/reports");
}

export async function deleteAffair(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  const found = await updateDb((db) => {
    const kept = db.affairs?.filter((a) => a.id !== id);
    const removed = kept?.length !== db.affairs?.length;
    db.affairs = kept;
    return removed;
  });
  // Only an id from our own list reaches the disk.
  if (found) await removeAffairFile(id);
  redirect("/admin/current-affairs");
}

export async function deleteLive(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  await updateDb((db) => {
    db.live = db.live.filter((l) => l.id !== id);
    db.attempts = db.attempts.filter((a) => a.liveId !== id);
  });
  redirect("/admin/live");
}
