import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Student } from "@/types";
import { tables } from "./store";

type Attempt = { state: string; verifier: string; nonce: string; next: string };

const random = () => randomBytes(32).toString("base64url");

/** The Google page where the student chooses an account, and the secrets to check the answer with. */
export function googleLogin(redirectUri: string, next: string) {
  const attempt: Attempt = { state: random(), verifier: random(), nonce: random(), next };
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: createHash("sha256").update(attempt.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { url, attempt };
}

export function readAttempt(value: string | undefined): Attempt | null {
  try {
    return JSON.parse(value ?? "null");
  } catch {
    return null;
  }
}

/** Exchanges the code from Google for the name and email of the student. */
export async function googleProfile(code: string, { verifier, nonce }: Attempt, redirectUri: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Google refused the login: ${res.status} ${(await res.text()).slice(0, 300)}`);
  const { id_token } = (await res.json()) as { id_token: string };
  // The token comes straight from Google over HTTPS, so its signature does not need a second check.
  const claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString("utf8")) as {
    iss: string; aud: string; exp: number; nonce?: string; sub: string; email?: string; email_verified?: boolean; name?: string;
  };
  const valid =
    ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) &&
    claims.aud === process.env.GOOGLE_CLIENT_ID &&
    claims.exp * 1000 > Date.now() &&
    claims.nonce === nonce &&
    !!claims.sub && !!claims.email && claims.email_verified === true;
  if (!valid) throw new Error("The answer from Google did not match this login.");
  return { googleId: claims.sub, email: claims.email!.toLowerCase(), name: (claims.name ?? "").trim().slice(0, 60) };
}

/** Finds the student of this Google account, or creates a new one. */
export async function studentOfGoogle(profile: Awaited<ReturnType<typeof googleProfile>>): Promise<Student> {
  const { googleId, email, name } = profile;
  const students = tables.students();
  const known = await students.findOne({ googleId });
  if (known) {
    // The email of a Google account can change. An email that another student has is left as it is.
    if (known.email !== email && !(await students.findOne({ email }))) {
      await students.updateOne({ _id: known._id }, { $set: { email } });
    }
    return known;
  }
  const now = Date.now();
  const id = randomUUID();
  // Google has confirmed the email, so an account with the same email belongs to the same person.
  // Two logins at the same moment still give one student, because the email is unique.
  const add = () =>
    students.findOneAndUpdate(
      { email },
      { $set: { googleId }, $setOnInsert: { _id: id, id, name: name || email.split("@")[0], createdAt: now, lastSeenAt: now, rev: 0 } },
      { upsert: true, returnDocument: "after" },
    );
  const student = await add().catch(add);
  if (!student) throw new Error("The student could not be saved.");
  return student;
}
