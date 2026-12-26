import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryHub } from "@/components/category-hub";
import { catalog, categories, categorySlug, findCategory } from "@/lib/catalog";

type Props = PageProps<"/exams/[category]">;

/** SSC has a page of its own next to this one. */
export const generateStaticParams = () =>
  categories.filter((name) => name !== "SSC").map((name) => ({ category: categorySlug(name) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = findCategory((await params).category);
  return { title: name ? `${name} exams` : "Page not found" };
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
  return <CategoryHub key={name} name={name} items={catalog.filter((i) => i.category === name)} />;
}
