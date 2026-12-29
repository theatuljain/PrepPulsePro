import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { DashboardView } from "@/components/dashboard-view";
import { NextLive } from "@/components/next-live";
import { SpaceTabs } from "@/components/site-nav";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/dashboard" />
      <DashboardView
        live={
          <Suspense fallback={<p className="mt-3 rounded-2xl border border-line bg-white p-5 text-muted">Looking for live exams…</p>}>
            <Live />
          </Suspense>
        }
      />
    </div>
  );
}

async function Live() {
  await connection();
  return <NextLive exams={await liveItems()} now={currentTime()} />;
}
