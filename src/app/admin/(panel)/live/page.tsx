import Link from "next/link";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { findStage } from "@/lib/exams";
import { listAttempts, listLive } from "@/lib/store";
import { currentTime, formatIst } from "@/lib/time";

export default async function LiveExams() {
  await requireAdmin();
  const [live, attempts, { exams }] = await Promise.all([listLive(), listAttempts(), loadCatalog()]);
  const now = currentTime();
  return (
    <>
      <AdminHead title="Live exams" text="Every student writes the same paper in the time you choose, and gets a rank.">
        <Link href="/admin/live/new" className="btn btn-primary">Schedule live exam</Link>
      </AdminHead>
      {live.length === 0 ? (
        <Empty>No live exams yet. Schedule one and it will appear on the website.</Empty>
      ) : (
        <ul className="panel divide-y divide-line">
          {[...live].sort((a, b) => b.startAt - a.startAt).map((l) => {
            const found = findStage(exams, l.exam, l.stage);
            const status = now < l.startAt ? "Upcoming" : now < l.endAt ? "Open now" : "Finished";
            return (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
                <div>
                  <p className={`font-semibold ${status === "Open now" ? "text-done" : "text-muted"}`}>{status}</p>
                  <h2 className="text-lg font-bold">{l.title}</h2>
                  <p>{found?.exam.name} {found?.stage.name}, {l.minutes} minutes</p>
                  <p className="text-muted">{formatIst(l.startAt)} to {formatIst(l.endAt)}</p>
                </div>
                <div className="flex items-center gap-5">
                  <span>{attempts.filter((a) => a.liveId === l.id).length} joined</span>
                  <Link href={`/admin/live/${l.id}`} className="btn btn-plain" aria-label={`Edit ${l.title}`}>Edit</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
