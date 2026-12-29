import Link from "next/link";
import { PublishButton } from "@/components/admin/paper-forms";
import { AdminHead, Empty, Status } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { shownCatalog } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog-data";
import { formatIst } from "@/lib/time";

export default async function Papers() {
  await requireAdmin();
  const catalog = await loadCatalog();
  const shown = new Set(shownCatalog(catalog).exams.flatMap((e) => e.stages.flatMap((s) => s.papers.map((p) => p.id))));
  const groups = catalog.exams.flatMap((e) => e.stages.filter((s) => s.papers.length > 0).map((s) => ({ name: `${e.name} ${s.name}`, papers: s.papers })));
  return (
    <>
      <AdminHead title="Question papers" text="Mock tests and previous year papers that you upload from Excel. A new paper is a draft until you publish it.">
        <Link href="/admin/papers/new" className="btn btn-primary">Upload paper</Link>
      </AdminHead>
      {groups.length === 0 && <Empty>No paper has been uploaded yet. The website shows only the sample tests until then.</Empty>}
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.name}>
            <h2 className="mb-3 text-xl font-bold">{g.name}</h2>
            <ul className="panel divide-y divide-line">
              {g.papers.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5">
                  <div className="min-w-0 flex-1 basis-60">
                    <h3 className="text-lg font-bold">{p.title}</h3>
                    <p className="text-muted">
                      {p.year ? `Previous year paper ${p.year}` : "Mock test"}, {p.count} questions, {p.minutes} minutes. Uploaded {formatIst(p.createdAt)}
                    </p>
                  </div>
                  <Status on={shown.has(p.id)} text={p.published ? "Exam is hidden" : "Not published"} />
                  <div className="flex gap-2.5">
                    <PublishButton id={p.id} title={p.title} published={p.published} />
                    <Link href={`/admin/papers/${p.id}`} aria-label={`Open ${p.title}`} className="btn btn-plain px-4">Open</Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
