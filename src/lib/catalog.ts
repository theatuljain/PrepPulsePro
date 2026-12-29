import { hasSamples, testCount, type Catalog, type Exam } from "./exams";

export const categoryHref = (slug: string) => `/exams/${slug}`;
/** Always asks for the exam, even when this browser remembers one. */
export const chooseHref = (slug: string) => `${categoryHref(slug)}?choose=1`;

/** Railways is the category, but one exam is a Railway exam. */
export const categoryLabel = (name: string) => name.replace(/s$/, "");

/** What students may see: nothing hidden, and nothing that would open an empty page. */
export function shownCatalog({ categories, exams, subjects }: Catalog): Catalog {
  const open = new Set(categories.filter((c) => !c.hidden).map((c) => c.slug));
  const shown = exams
    .filter((e) => !e.hidden && open.has(e.category))
    .map((e) => ({
      ...e,
      stages: e.stages
        .map((s) => ({ ...s, papers: s.papers.filter((p) => p.published) }))
        .filter((s) => !s.hidden && (hasSamples(s) || s.papers.length > 0)),
    }))
    .filter((e) => e.stages.length > 0);
  return { categories: categories.filter((c) => !c.hidden && shown.some((e) => e.category === c.slug)), exams: shown, subjects };
}

export type CatalogItem = {
  id: string;
  name: string;
  tagline: string;
  tests: number;
  href: string;
  /** Everything the search box looks at, in small letters. */
  words: string;
};

export const catalogItem = (exam: Exam, category: string): CatalogItem => ({
  id: exam.slug,
  name: exam.name,
  tagline: `${exam.fullName}. Posts: ${exam.posts}.`,
  tests: testCount(exam),
  href: `${categoryHref(exam.category)}?exam=${exam.slug}`,
  words: [exam.name, exam.body, category, exam.eligibility, exam.fullName, exam.posts].join(" ").toLowerCase(),
});
