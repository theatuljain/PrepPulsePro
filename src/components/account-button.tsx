"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { loginOpen } from "@/lib/site";
import { useAccount } from "./account";
import { LoginLink } from "./login-link";

const look = "flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white font-semibold transition-colors hover:border-brand";

/** Log in, or the way to the dashboard of the student who is logged in. */
export function AccountButton() {
  const account = useAccount();
  if (!loginOpen) return null;
  if (!account) return <span aria-hidden className={`${look} w-11 sm:w-28`} />;
  const { student } = account;
  if (student) {
    return (
      <Link href={student.phone ? "/dashboard" : "/welcome"} className={`${look} p-1 sm:pr-4`}>
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-heading font-bold text-white">
          {[...student.name][0]?.toUpperCase()}
        </span>
        <span className="sr-only max-w-32 truncate sm:not-sr-only">{student.name.split(" ")[0]}</span>
      </Link>
    );
  }
  return (
    <Suspense fallback={<span aria-hidden className={`${look} w-11 sm:w-28`} />}>
      <LoginLink className={`${look} sm:px-5`}>
        <LogIn aria-hidden className="size-5" />
        <span className="sr-only sm:not-sr-only">Log in</span>
      </LoginLink>
    </Suspense>
  );
}
