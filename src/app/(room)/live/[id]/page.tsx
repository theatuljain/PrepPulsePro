import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TestRoom } from "@/components/exam/test-room";
import { livePaper } from "@/lib/papers";
import { readDb } from "@/lib/store";
import { currentTime } from "@/lib/time";

export const metadata: Metadata = { title: "Live exam" };

export default function LiveExamPage({ params }: PageProps<"/live/[id]">) {
  return (
    <Suspense fallback={<p className="p-8 text-lg">Opening the live exam…</p>}>
      <LiveRoom params={params} />
    </Suspense>
  );
}

async function LiveRoom({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const live = (await readDb()).live.find((l) => l.id === id);
  const paper = live && livePaper(live);
  if (!live || !paper) notFound();
  return (
    <TestRoom
      testRef={{ kind: "live", id }}
      meta={paper.meta}
      schedule={{ startAt: live.startAt, endAt: live.endAt, now: currentTime() }}
    />
  );
}
