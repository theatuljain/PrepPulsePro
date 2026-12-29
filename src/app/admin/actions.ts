"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { removeAffairFile } from "@/lib/affairs";
import { checkPassword, closeSession, hashPassword, openSession, requireAdmin, setupOpen } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { findStage } from "@/lib/exams";
import { countJoined, findAdmin, findLive, tables } from "@/lib/store";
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
  if (!setupOpen) return { error: "The admin account cannot be created on this website." };
  const username = text(form, "username");
  const password = raw(form, "password");
  const problem = credentialProblem(username, password, raw(form, "repeat"));
  if (problem) return { error: problem };
  const secret = randomBytes(32).toString("hex");
  try {
    await tables.admin().insertOne({ _id: "admin", username, ...hashPassword(password), secret });
  } catch (error) {
    if ((error as { code?: unknown }).code !== 11000) throw error;
    return { error: "An admin account already exists. Log in instead." };
  }
  await openSession(secret);
  redirect("/admin");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const admin = await findAdmin();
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
  const current = raw(form, "current").slice(0, 200);
  const repeat = raw(form, "repeat");
  const typed = raw(form, "password");
  const admin = await findAdmin();
  if (!admin || !checkPassword(current, admin.salt, admin.hash))
    return { error: "The current password is wrong." };
  // Both new password boxes left empty: only the admin ID changes.
  const keep = !typed && !repeat;
  const problem = credentialProblem(username, keep ? current : typed, keep ? current : repeat);
  if (problem) return { error: problem };
  const secret = randomBytes(32).toString("hex");
  await tables.admin().updateOne({ _id: "admin" }, { $set: { username, secret, ...(keep ? {} : hashPassword(typed)) } });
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
  if (!findStage((await loadCatalog()).exams, exam, stage)) return { error: "Choose an exam." };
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
  if (id) {
    const live = await findLive(id);
    if (!live) return { error: "This live exam was removed." };
    const paperChanged =
      live.exam !== exam || live.stage !== stage || live.set !== set || live.minutes !== minutes;
    if (paperChanged && (await countJoined(id)))
      return { error: "Students have already joined, so the exam, paper and duration cannot be changed." };
    await tables.live().updateOne({ _id: id }, { $set: values });
  } else {
    const newId = randomUUID().slice(0, 8);
    await tables.live().insertOne({ _id: newId, id: newId, ...values });
  }
  redirect("/admin/live");
}

export async function solveReport(form: FormData) {
  await requireAdmin();
  await tables.reports().deleteMany({ questionId: text(form, "id") });
  redirect("/admin/reports");
}

export async function deleteAffair(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  const { deletedCount } = await tables.affairs().deleteOne({ _id: id });
  // Only an id from our own list reaches the disk.
  if (deletedCount) await removeAffairFile(id);
  redirect("/admin/current-affairs");
}

export async function deleteLive(form: FormData) {
  await requireAdmin();
  const id = text(form, "id");
  await tables.live().deleteOne({ _id: id });
  await tables.attempts().deleteMany({ liveId: id });
  redirect("/admin/live");
}
