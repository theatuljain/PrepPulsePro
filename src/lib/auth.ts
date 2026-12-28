import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDb } from "./store";

const COOKIE = "ppp_admin";
const DAYS = 7;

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
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const { admin } = await readDb();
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
  redirect((await readDb()).admin ? "/admin/login" : "/admin/setup");
}
