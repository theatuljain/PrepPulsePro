import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppBrowserNotice } from "@/components/app-browser-notice";
import { loginOpen } from "@/lib/site";
import { currentStudent, safeNext } from "@/lib/student";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

const problems: Record<string, string> = {
  cancelled: "The login was stopped before it finished. You can try again.",
  expired: "The login took too long, or it was opened in another tab. Try again.",
  failed: "Google login did not work this time. Try again in a minute.",
  blocked: "This account is blocked. Contact PrepPulsePro if you think this is a mistake.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="text-3xl font-bold">Log in</h1>
      {loginOpen ? (
        <>
          <p className="mt-2 text-muted">Use your Google account. New here? The same button creates your free account.</p>
          <Suspense fallback={<p className="mt-6">Loading…</p>}>
            <Button searchParams={searchParams} />
          </Suspense>
          <AppBrowserNotice />
        </>
      ) : (
        <>
          <p className="mt-2 text-muted">Accounts are not open yet. You can take every test without one.</p>
          <Link href="/exams" className="btn btn-primary mt-6">Choose a test</Link>
        </>
      )}
    </>
  );
}

async function Button({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const student = await currentStudent();
  if (student) redirect(student.phone ? next : `/welcome?next=${encodeURIComponent(next)}`);
  const problem = problems[String(query.error)];
  return (
    <>
      {problem && <p role="alert" className="mt-5 rounded-lg bg-[#fdebe8] px-4 py-3 font-semibold text-[#a92c19]">{problem}</p>}
      <a href={`/login/google?next=${encodeURIComponent(next)}`} className="btn btn-plain mt-6 w-full gap-3 border-[#8b9592]">
        <GoogleMark /> Continue with Google
      </a>
      <p className="mt-4 text-sm text-muted">
        You stay logged in on this device for 30 days after your last visit. Log out in your profile when you use a shared computer.
      </p>
    </>
  );
}

/** The mark that Google asks websites to show on this button. */
function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
