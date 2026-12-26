import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LiveList } from "@/components/live-list";
import { PageHead } from "@/components/page-head";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

export const metadata: Metadata = { title: "Live exams" };

export default function LivePage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <PageHead
        title="Live exams"
        text="Everyone takes the same paper during a fixed time. Join while the exam is open, then see your rank."
      />
      <Suspense fallback={<p className="mt-8">Loading live exams…</p>}>
        <Exams />
      </Suspense>
    </div>
  );
}

async function Exams() {
  await connection();
  return <LiveList exams={await liveItems()} now={currentTime()} />;
}
