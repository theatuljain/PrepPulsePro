import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  const { username } = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div className="flex flex-col gap-3 border-b border-line bg-mist p-3 md:w-60 md:shrink-0 md:gap-8 md:border-r md:border-b-0 md:p-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin">
            <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro admin" width={900} height={311} priority className="h-12 w-auto md:h-16" />
          </Link>
          <Link href="/" className="flex min-h-11 items-center underline md:hidden">View site</Link>
        </div>
        <AdminNav />
        <div className="flex items-center justify-between gap-3 px-3 md:mt-auto md:block md:space-y-1">
          <p className="truncate text-sm text-muted">Logged in as {username}</p>
          <Link href="/" className="hidden min-h-11 items-center underline md:flex">View site</Link>
          <form action={logout}>
            <button className="min-h-11 underline">Log out</button>
          </form>
        </div>
      </div>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
