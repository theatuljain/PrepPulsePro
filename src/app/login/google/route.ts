import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { googleLogin, googleProfile, readAttempt, studentOfGoogle } from "@/lib/google";
import { loginOpen, siteUrl } from "@/lib/site";
import { cookieOptions, openStudentSession, safeNext } from "@/lib/student";

const COOKIE = "ppp_google";

/** Opens Google, and is also the address that Google sends the student back to. */
export async function GET(request: NextRequest) {
  if (!loginOpen) redirect("/login");
  const query = request.nextUrl.searchParams;
  // The host the browser asked for. nextUrl can hold another name for the same computer.
  const origin = siteUrl || `http://${request.headers.get("host")}`;
  const redirectUri = `${origin}/login/google`;
  const jar = await cookies();

  if (!query.has("code") && !query.has("error")) {
    const { url, attempt } = googleLogin(redirectUri, safeNext(query.get("next")));
    jar.set(COOKIE, JSON.stringify(attempt), { ...cookieOptions, maxAge: 600 });
    redirect(url.toString());
  }

  const attempt = readAttempt(jar.get(COOKIE)?.value);
  jar.delete(COOKIE);
  const next = safeNext(attempt?.next);
  const back = (error: string) => redirect(`/login?error=${error}&next=${encodeURIComponent(next)}`);
  if (query.has("error")) back("cancelled");
  if (!attempt || query.get("state") !== attempt.state) return back("expired");

  let student;
  try {
    student = await studentOfGoogle(await googleProfile(query.get("code")!, attempt, redirectUri));
    if (!student.blocked) await openStudentSession(student.id);
  } catch (error) {
    console.error(error);
    return back("failed");
  }
  if (student.blocked) return back("blocked");
  redirect(student.phone ? next : `/welcome?next=${encodeURIComponent(next)}`);
}
