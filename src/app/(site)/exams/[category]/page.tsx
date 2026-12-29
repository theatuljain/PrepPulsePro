import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TestHub } from "@/components/test-hub";
import { categoryLabel } from "@/lib/catalog";
import { getShown } from "@/lib/catalog-data";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

type Props = PageProps<"/exams/[category]">;

const findCategory = async (slug: string) => (await getShown()).categories.find((c) => c.slug === slug);

export async function generateStaticParams() {
  const { categories } = await getShown();
  // Next.js needs at least one page here, even when everything is hidden.
  return categories.length ? categories.map((c) => ({ category: c.slug })) : [{ category: "ssc" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findCategory((await params).category);
  return { title: found ? `${categoryLabel(found.name)} exams` : "Page not found" };
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-lg">Opening the exams…</p>}>
      <Category params={params} />
    </Suspense>
  );
}

async function Category({ params }: Pick<Props, "params">) {
  const { category } = await params;
  if (!(await findCategory(category))) notFound();
  return (
    <Suspense fallback={<TestHub key={category} category={category} live={[]} now={0} />}>
      <Hub category={category} />
    </Suspense>
  );
}

async function Hub({ category }: { category: string }) {
  await connection();
  return <TestHub key={category} category={category} live={await liveItems()} now={currentTime()} />;
}
