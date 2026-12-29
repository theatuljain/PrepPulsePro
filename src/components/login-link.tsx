"use client";

import { usePathname } from "next/navigation";

/** Opens the login page and comes back to this page after it. */
export function LoginLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const path = usePathname();
  // A full page load, so the account is read again after coming back.
  return <a href={`/login?next=${encodeURIComponent(path === "/" ? "/dashboard" : path)}`} className={className}>{children}</a>;
}
