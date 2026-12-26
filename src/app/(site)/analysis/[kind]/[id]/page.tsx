import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnalysisView } from "@/components/exam/analysis-view";

export const metadata: Metadata = { title: "Analysis", robots: { index: false } };

type Props = PageProps<"/analysis/[kind]/[id]">;

export default function AnalysisPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-lg">Opening your result…</p>}>
      <View params={params} />
    </Suspense>
  );
}

async function View({ params }: Pick<Props, "params">) {
  const { kind, id } = await params;
  if (kind !== "practice" && kind !== "live") notFound();
  return <AnalysisView key={id} testRef={{ kind, id }} />;
}
