import { AffairUpload, DeleteAffair } from "@/components/admin/affair-forms";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { siteUrl } from "@/lib/site";
import { listAffairs } from "@/lib/store";
import { fileSize, formatIst, monthName, thisMonth } from "@/lib/time";

export default async function AdminCurrentAffairs() {
  await requireAdmin();
  const affairs = await listAffairs();
  const sorted = affairs.toSorted((a, b) => b.month.localeCompare(a.month) || b.uploadedAt - a.uploadedAt);
  return (
    <>
      <AdminHead title="Current affairs" text="Upload a PDF for each month. A month can have more than one PDF." />
      <AffairUpload current={thisMonth()} />
      <h2 className="mt-8 mb-3 text-xl font-bold">Uploaded PDFs ({sorted.length})</h2>
      {sorted.length === 0 ? <Empty>Nothing is uploaded yet.</Empty> : (
      <ul className="panel divide-y divide-line">
        {sorted.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
            <div className="min-w-0">
              <h3 className="text-lg font-bold break-words">{a.title}</h3>
              <p className="text-muted">{monthName(a.month)}, {fileSize(a.size)}, uploaded {formatIst(a.uploadedAt)}</p>
            </div>
            <div className="flex gap-3">
              <a href={`${siteUrl}/current-affairs/file/${a.id}`} target="_blank" aria-label={`View ${a.title}, opens in a new tab`} className="btn btn-plain">View</a>
              <DeleteAffair id={a.id} title={a.title} />
            </div>
          </li>
        ))}
      </ul>
      )}
    </>
  );
}
