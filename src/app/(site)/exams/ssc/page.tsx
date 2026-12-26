import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { TestHub } from "@/components/test-hub";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

export const metadata: Metadata = { title: "SSC exams" };

export default function SscPage() {
  return (
    <Suspense fallback={<TestHub live={[]} now={0} />}>
      <Hub />
    </Suspense>
  );
}

async function Hub() {
  await connection();
  return <TestHub live={await liveItems()} now={currentTime()} />;
}
