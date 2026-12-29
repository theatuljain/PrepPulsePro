import Link from "next/link";
import { AdminHead, Empty, Status } from "@/components/admin/page-parts";
import { HideButton, MoveButtons } from "@/components/admin/row-actions";
import { requireAdmin } from "@/lib/auth";
import { shownCatalog } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog-data";

export default async function Exams() {
  await requireAdmin();
  const catalog = await loadCatalog();
  const shown = new Set(shownCatalog(catalog).exams.map((e) => e.slug));
  const { categories, exams } = catalog;
  return (
    <>
      <AdminHead title="Exams" text="Each exam has one or more stages, such as Pre and Mains. Open an exam to change its details and stages.">
        {categories.length > 0 && <Link href="/admin/exams/new" className="btn btn-primary">Add exam</Link>}
      </AdminHead>
      {categories.length === 0 && <Empty>Add a category first. Exams are kept inside categories.</Empty>}
      <div className="space-y-8">
        {categories.map((c) => {
          const list = exams.filter((e) => e.category === c.slug);
          return (
            <section key={c.slug} aria-label={c.name}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
                <h2 className="text-xl font-bold">{c.name}{c.hidden && " (hidden)"}</h2>
                <Link href={`/admin/exams/new?category=${c.slug}`} aria-label={`Add exam to ${c.name}`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">
                  Add exam here
                </Link>
              </div>
              {list.length === 0 ? <Empty>No exams in this category.</Empty> : (
                <ul className="panel divide-y divide-line">
                  {list.map((e, i) => (
                    <li key={e.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                      <MoveButtons kind="exam" id={e.slug} name={e.name} first={i === 0} last={i === list.length - 1} />
                      <div className="min-w-0 flex-1 basis-60">
                        <h3 className="text-lg font-bold">{e.name}</h3>
                        <p className="text-muted">{e.stages.length ? e.stages.map((s) => s.name).join(", ") : "No stages yet"}</p>
                      </div>
                      <Status on={shown.has(e.slug)} text={e.hidden ? "Hidden" : c.hidden ? "Category is hidden" : e.stages.length ? "No stage is ready" : "Add a stage first"} />
                      <div className="flex gap-2.5">
                        <HideButton kind="exam" id={e.slug} name={e.name} hidden={!!e.hidden} />
                        <Link href={`/admin/exams/${e.slug}`} aria-label={`Open ${e.name}`} className="btn btn-plain px-4">Open</Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
