import Link from "next/link";
import { AdminHead, Empty, Status } from "@/components/admin/page-parts";
import { HideButton, MoveButtons } from "@/components/admin/row-actions";
import { CategoryIcon } from "@/components/category-icon";
import { requireAdmin } from "@/lib/auth";
import { shownCatalog } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog-data";

export default async function Categories() {
  await requireAdmin();
  const catalog = await loadCatalog();
  const shown = new Set(shownCatalog(catalog).categories.map((c) => c.slug));
  const { categories, exams } = catalog;
  return (
    <>
      <AdminHead title="Categories" text="The groups students choose from first, such as SSC or Banking. This is also their order on the website.">
        <Link href="/admin/categories/new" className="btn btn-primary">Add category</Link>
      </AdminHead>
      {categories.length === 0 ? <Empty>No categories yet. Add one, then add its exams.</Empty> : (
        <ul className="panel divide-y divide-line">
          {categories.map((c, i) => {
            const count = exams.filter((e) => e.category === c.slug).length;
            return (
              <li key={c.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                <MoveButtons kind="category" id={c.slug} name={c.name} first={i === 0} last={i === categories.length - 1} />
                <CategoryIcon icon={c.icon} className="size-7 shrink-0 text-pulse-dark" />
                <div className="min-w-0 flex-1 basis-60">
                  <h2 className="text-lg font-bold">{c.name}</h2>
                  <p className="text-muted">{count} {count === 1 ? "exam" : "exams"}</p>
                </div>
                <Status on={shown.has(c.slug)} text={c.hidden ? "Hidden" : count ? "Its exams are not ready" : "Add an exam first"} />
                <div className="flex gap-2.5">
                  <HideButton kind="category" id={c.slug} name={c.name} hidden={!!c.hidden} />
                  <Link href={`/admin/categories/${c.slug}`} aria-label={`Edit ${c.name}`} className="btn btn-plain px-4">Edit</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
