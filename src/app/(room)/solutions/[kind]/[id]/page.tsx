import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SolutionsView } from "@/components/exam/solutions-view";

export const metadata: Metadata = { title: "Solutions", robots: { index: false } };

type Props = PageProps<"/solutions/[kind]/[id]">;

export default function SolutionsPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-lg">Opening your result…</p>}>
      <View params={params} />
    </Suspense>
  );
}

async function View({ params }: Pick<Props, "params">) {
  const { kind, id } = await params;
  if (kind !== "practice" && kind !== "live") notFound();
  return <SolutionsView key={id} testRef={{ kind, id }} />;
}
