import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { findStage } from "@/lib/exams";
import { readDb } from "@/lib/store";
import { currentTime, formatIst } from "@/lib/time";

export default async function LiveExams() {
  await requireAdmin();
  const { live, attempts } = await readDb();
  const now = currentTime();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Live exams</h1>
        <Link href="/admin/live/new" className="btn btn-primary">Schedule live exam</Link>
      </div>
      {live.length === 0 ? (
        <p className="mt-6 text-muted">No live exams yet. Schedule one and it will appear on the website.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {[...live].sort((a, b) => b.startAt - a.startAt).map((l) => {
            const found = findStage(l.exam, l.stage);
            const status = now < l.startAt ? "Upcoming" : now < l.endAt ? "Open now" : "Finished";
            return (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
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
