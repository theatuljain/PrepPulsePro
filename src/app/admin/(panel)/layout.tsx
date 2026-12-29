import type { Metadata } from "next";
import { ExternalLink, LogOut } from "lucide-react";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { siteUrl } from "@/lib/site";
import { logout } from "../actions";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const row = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-medium transition-colors hover:bg-white/10";
  return (
    <div className="min-h-dvh bg-ivory lg:flex">
      <AdminNav
        footer={
          <>
            <a href={`${siteUrl}/`} target="_blank" className={row}>
              <ExternalLink aria-hidden className="size-5" /> View website
            </a>
            <form action={logout}>
              <button className={row}><LogOut aria-hidden className="size-5" /> Log out</button>
            </form>
          </>
        }
      />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<Waiting />}>
            <Checked>{children}</Checked>
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function Checked({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}

function Waiting() {
  return (
    <div role="status" aria-label="Loading">
      <div className="h-9 w-56 rounded-lg bg-mist" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => <div key={n} className="h-28 rounded-2xl bg-mist" />)}
      </div>
      <div className="mt-6 h-64 rounded-2xl bg-mist" />
    </div>
  );
}
