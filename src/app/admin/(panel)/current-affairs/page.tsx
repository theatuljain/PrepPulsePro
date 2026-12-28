import { AffairUpload, DeleteAffair } from "@/components/admin/affair-forms";
import { requireAdmin } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { fileSize, formatIst, monthName, thisMonth } from "@/lib/time";

export default async function AdminCurrentAffairs() {
  await requireAdmin();
  const { affairs = [] } = await readDb();
  const sorted = affairs.toSorted((a, b) => b.month.localeCompare(a.month) || b.uploadedAt - a.uploadedAt);
  return (
    <>
      <h1 className="text-3xl font-bold">Current affairs</h1>
      <p className="mt-1 text-muted">Upload a PDF for each month. A month can have more than one PDF.</p>
      <AffairUpload current={thisMonth()} />
      <h2 className="mt-10 text-xl font-bold">Uploaded PDFs ({sorted.length})</h2>
      {sorted.length === 0 && <p className="mt-3 text-muted">Nothing is uploaded yet.</p>}
      <ul className="mt-3 max-w-3xl divide-y divide-line">
        {sorted.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <h3 className="text-lg font-bold break-words">{a.title}</h3>
              <p className="text-muted">{monthName(a.month)}, {fileSize(a.size)}, uploaded {formatIst(a.uploadedAt)}</p>
            </div>
            <div className="flex gap-3">
              <a href={`/current-affairs/file/${a.id}`} target="_blank" aria-label={`View ${a.title}, opens in a new tab`} className="btn btn-plain">View</a>
              <DeleteAffair id={a.id} title={a.title} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
