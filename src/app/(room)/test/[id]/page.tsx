import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestRoom } from "@/components/exam/test-room";
import { getShown } from "@/lib/catalog-data";
import { allPracticeIds, practicePaper } from "@/lib/papers";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

export const generateStaticParams = async () => (await allPracticeIds()).map((id) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/test/[id]">): Promise<Metadata> {
  return { title: (await practicePaper((await params).id))?.meta.title ?? "Not found" };
}

export default async function TestPage({ params }: PageProps<"/test/[id]">) {
  // Read before the id, so that the prebuilt shell of this page is also renewed when the admin changes something.
  // Without it, a test of a newly added exam says "does not exist" the first time it is opened.
  await getShown();
  const { id } = await params;
  const paper = await practicePaper(id);
  if (!paper) notFound();
  return <TestRoom testRef={{ kind: "practice", id }} meta={paper.meta} />;
}
