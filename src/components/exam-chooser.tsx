"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { catalogItem, chooseHref } from "@/lib/catalog";
import { testCount } from "@/lib/exams";
import { useCatalog } from "./catalog-context";
import { CategoryIcon } from "./category-icon";

/** Categories, or the exams that match the search box of the header. */
export function ExamChooser() {
  const query = (useSearchParams().get("q") ?? "").trim();
  return query ? <Results query={query} /> : <CategoryCards />;
}

/** One box for each category. Its exams are asked for on the next page. */
export function CategoryCards() {
  const { categories, exams } = useCatalog();
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {categories.map(({ slug, name, about, icon }) => {
        const list = exams.filter((e) => e.category === slug);
        return (
          <li
            key={slug}
            className="card relative flex flex-col p-5"
          >
            <CategoryIcon icon={icon} className="size-9 text-pulse-dark" />
            <h2 className="mt-4 text-xl font-bold">
              <Link href={chooseHref(slug)} className="after:absolute after:inset-0 after:rounded-2xl">{name}</Link>
            </h2>
            <p className="mt-1 flex-1 text-muted">{about}</p>
            <p className="mt-4 font-semibold">
              {list.length} {list.length === 1 ? "exam" : "exams"}, {list.reduce((n, i) => n + testCount(i), 0)} tests
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function Results({ query }: { query: string }) {
  const { categories, exams } = useCatalog();
  const words = query.toLowerCase().split(/\s+/);
  const found = exams
    .map((e) => catalogItem(e, categories.find((c) => c.slug === e.category)?.name ?? ""))
    .filter((i) => words.every((word) => i.words.includes(word)));
  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 role="status" className="text-xl font-bold">
          {found.length === 0 ? "No exam" : found.length === 1 ? "1 exam" : `${found.length} exams`} found for “{query}”
        </h2>
        <Link href="/exams" className="flex min-h-11 items-center font-semibold underline underline-offset-4">
          Show all categories
        </Link>
      </div>
      {found.length === 0 && <p className="mt-1 text-muted">Try a shorter name, such as CGL or bank.</p>}
      <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {found.map((i) => (
          <li key={i.id} className="card relative p-5">
            <h3 className="text-xl font-bold">
              <Link href={i.href} className="after:absolute after:inset-0 after:rounded-2xl">{i.name}</Link>
            </h3>
            <p className="mt-1 text-muted">{i.tagline}</p>
            <p className="mt-3 font-semibold">{i.tests} tests</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
