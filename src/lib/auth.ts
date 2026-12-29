import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { findAdmin } from "./store";

const COOKIE = "ppp_admin";
const DAYS = 7;

/**
 * The first admin account is created on a developer's computer, never on the public website,
 * where any visitor could claim it.
 */
export const setupOpen = process.env.NODE_ENV !== "production" || process.env.ADMIN_SETUP === "open";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: scryptSync(password, salt, 64).toString("hex") };
}

export const checkPassword = (password: string, salt: string, hash: string) =>
  timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));

const sign = (secret: string, value: string) =>
  createHmac("sha256", secret).update(value).digest("hex");

export async function openSession(secret: string) {
  const expires = String(Date.now() + DAYS * 86400_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(secret, expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function closeSession() {
  (await cookies()).delete(COOKIE);
}

/** The admin who is logged in, or null. */
export async function currentAdmin() {
  // The database may only be asked for a real visit, never while Next prepares a page in advance.
  await connection();
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const admin = await findAdmin();
  if (!admin) return null;
  const [expires, signature = ""] = value.split(".");
  const expected = Buffer.from(sign(admin.secret, expires));
  const given = Buffer.from(signature);
  const valid =
    given.length === expected.length &&
    timingSafeEqual(given, expected) &&
    Number(expires) > Date.now();
  return valid ? { username: admin.username } : null;
}

/** Call at the top of every admin page and admin action. */
export async function requireAdmin() {
  const admin = await currentAdmin();
  if (admin) return admin;
  redirect("/admin/login");
}
