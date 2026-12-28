import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TestHub } from "@/components/test-hub";
import { categories, categoryLabel, categorySlug, findCategory } from "@/lib/catalog";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

type Props = PageProps<"/exams/[category]">;

export const generateStaticParams = () => categories.map((name) => ({ category: categorySlug(name) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = findCategory((await params).category);
  return { title: name ? `${categoryLabel(name)} exams` : "Page not found" };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-lg">Opening the exams…</p>}>
      <Category params={params} />
    </Suspense>
  );
}

async function Category({ params }: Pick<Props, "params">) {
  const name = findCategory((await params).category);
  if (!name) notFound();
  return (
    <Suspense fallback={<TestHub key={name} category={name} live={[]} now={0} />}>
      <Hub category={name} />
    </Suspense>
  );
}

async function Hub({ category }: { category: string }) {
  await connection();
  return <TestHub key={category} category={category} live={await liveItems()} now={currentTime()} />;
}
