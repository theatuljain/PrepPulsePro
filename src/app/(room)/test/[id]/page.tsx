import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestRoom } from "@/components/exam/test-room";
import { allPracticeIds, practicePaper } from "@/lib/papers";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

export const generateStaticParams = () => allPracticeIds().map((id) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/test/[id]">): Promise<Metadata> {
  return { title: practicePaper((await params).id)?.meta.title ?? "Not found" };
}

export default async function TestPage({ params }: PageProps<"/test/[id]">) {
  const { id } = await params;
  const paper = practicePaper(id);
  if (!paper) notFound();
  return <TestRoom testRef={{ kind: "practice", id }} meta={paper.meta} />;
}
