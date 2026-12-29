import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { shownCatalog } from "./catalog";
import type { Catalog } from "./exams";
import { inBank, questionCounts, tables } from "./store";

/** Changed by every admin action that edits categories, exams, subjects or questions. */
export const CATALOG = "catalog";

const read = <T extends object>(rows: (T & { _id: string })[]) =>
  rows.map((row) => {
    const copy: Partial<T & { _id: string }> = { ...row };
    delete copy._id;
    return copy as T;
  });

/** Everything, hidden exams too. Use getShown for pages that students open. */
export async function getCatalog() {
  "use cache";
  cacheTag(CATALOG);
  // Admin changes show at once. The time limit covers changes made from another computer.
  cacheLife({ stale: 300, revalidate: 300, expire: 86_400 });
  return loadCatalog();
}

/** Straight from the database, for the admin pages. */
export async function loadCatalog(): Promise<Catalog> {
  const [categories, exams, subjects, counts, papers] = await Promise.all([
    tables.categories().find().sort({ order: 1 }).toArray(),
    tables.exams().find().sort({ order: 1 }).toArray(),
    tables.subjects().find().sort({ order: 1 }).toArray(),
    questionCounts(),
    tables.papers().find().sort({ createdAt: -1 }).toArray(),
  ]);
  const named = new Map(subjects.map((s) => [s.slug, s.name]));
  return {
    categories: read(categories),
    subjects: read(subjects),
    exams: read(exams).map((exam) => ({
      ...exam,
      stages: exam.stages.map((stage) => {
        const subjects = stage.subjects.flatMap(({ key, name, extra }) => {
          const subject = named.get(key);
          const count = counts[key] ?? 0;
          return subject && count ? [{ key, name: name ?? subject, extra, count }] : [];
        });
        // A subject without questions is left out of the paper, and so is its time.
        const minutes = stage.sectionMinutes ? stage.sectionMinutes * subjects.filter((x) => !x.extra).length : stage.minutes;
        return { ...stage, minutes, subjects, papers: read(papers.filter((p) => p.exam === exam.slug && p.stage === stage.slug)) };
      }),
    })),
  };
}

export const getShown = cache(async () => shownCatalog(await getCatalog()));

/** The questions of one subject in their fixed order, with answers. Never send these to the browser. */
export async function questionsOf(subject: string) {
  "use cache";
  cacheTag(CATALOG);
  cacheLife({ stale: 300, revalidate: 300, expire: 86_400 });
  return read(await tables.questions().find({ subject, ...inBank }).sort({ order: 1 }).toArray());
}

/** The questions of one uploaded paper, with answers. Never send these to the browser. */
export async function questionsOfPaper(paper: string) {
  "use cache";
  cacheTag(CATALOG);
  cacheLife({ stale: 300, revalidate: 300, expire: 86_400 });
  return read(await tables.questions().find({ paper }).sort({ order: 1 }).toArray());
}
