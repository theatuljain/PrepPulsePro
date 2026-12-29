import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Student, StudentInfo } from "@/types";
import { loginOpen } from "./site";
import { tables } from "./store";

const COOKIE = "ppp_student";
const DAYS = 30;
const DAY = 86400_000;

/** Holds the one test a visitor started without a login. */
export const GUEST = "ppp_guest";

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

/** Only the hash is saved, so a copy of the database cannot be used to log in. */
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

const readToken = async () => (await cookies()).get(COOKIE)?.value;

const keepToken = async (token: string) =>
  (await cookies()).set(COOKIE, token, { ...cookieOptions, maxAge: (DAYS * DAY) / 1000 });

export async function openStudentSession(studentId: string) {
  const token = randomBytes(32).toString("base64url");
  await tables.sessions().insertOne({ _id: hash(token), studentId, expiresAt: new Date(Date.now() + DAYS * DAY) });
  await keepToken(token);
}

/** Ends this login, or the login of every device. */
export async function closeStudentSession(everywhere: boolean) {
  const token = await readToken();
  const session = token && (await tables.sessions().findOneAndDelete({ _id: hash(token) }));
  if (session && everywhere) await tables.sessions().deleteMany({ studentId: session.studentId });
  (await cookies()).delete(COOKIE);
}

/** The student who is logged in, or null. The profile can still be incomplete, which means that phone is missing. */
export async function currentStudent(): Promise<Student | null> {
  // The login may only be checked for a real visit, never while Next prepares a page in advance.
  await connection();
  const token = await readToken();
  if (!token || !loginOpen) return null;
  const session = await tables.sessions().findOne({ _id: hash(token), expiresAt: { $gt: new Date() } });
  const student = session && (await tables.students().findOne({ _id: session.studentId }));
  return student && !student.blocked ? student : null;
}

/** Starts the 30 days again. It writes at most once a day, and only a route or an action may call it. */
export async function extendStudentSession(student: Student) {
  if (Date.now() - student.lastSeenAt < DAY) return;
  const token = await readToken();
  if (!token) return;
  const now = Date.now();
  await Promise.all([
    tables.sessions().updateOne({ _id: hash(token) }, { $set: { expiresAt: new Date(now + DAYS * DAY) } }),
    tables.students().updateOne({ _id: student.id }, { $set: { lastSeenAt: now } }),
  ]);
  await keepToken(token);
}

export const studentInfo = ({ id, name, email, phone, target }: Student): StudentInfo => ({ id, name, email, phone, target });

/** Ten digits, also when it is written with +91, 0 or spaces. null when it is not an Indian mobile number. */
export function cleanPhone(value: string) {
  const digits = value.replace(/[\s()-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** An address inside this website. Anything else becomes the dashboard. */
export function safeNext(value: unknown) {
  if (typeof value !== "string" || !/^\/(?![/\\])[\x21-\x7e]*$/.test(value)) return "/dashboard";
  return /^\/(login|welcome|account)(\/|\?|$)/.test(value) ? "/dashboard" : value;
}
