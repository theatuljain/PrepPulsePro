import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { currentTime, formatIst } from "@/lib/time";

export default async function Dashboard() {
  await requireAdmin();
  const { live, attempts, reports = [], affairs = [] } = await readDb();
  const now = currentTime();
  const open = live.filter((l) => l.startAt <= now && now < l.endAt);
  const upcoming = live.filter((l) => now < l.startAt).sort((a, b) => a.startAt - b.startAt);
  const submitted = attempts.filter((a) => a.submittedAt);
  const recent = [...submitted].sort((a, b) => b.submittedAt! - a.submittedAt!).slice(0, 5);
  const next = [...open, ...upcoming].slice(0, 5);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <Link href="/admin/live/new" className="btn btn-primary">Schedule live exam</Link>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          ["Open now", open.length, "/admin/live"],
          ["Upcoming", upcoming.length, "/admin/live"],
          ["Writing now", attempts.filter((a) => !a.submittedAt && a.deadline > now).length, "/admin/results"],
          ["Tests submitted", submitted.length, "/admin/results"],
          ["Questions reported", new Set(reports.map((r) => r.questionId)).size, "/admin/reports"],
          ["Current affairs PDFs", affairs.length, "/admin/current-affairs"],
        ].map(([label, value, href]) => (
          <div key={label} className="relative rounded-lg border border-line p-4 hover:border-brand">
            <dt><Link href={String(href)} className="after:absolute after:inset-0">{label}</Link></dt>
            <dd className="text-3xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Open and upcoming exams</h2>
          {next.length === 0 && <p className="mt-3 text-muted">Nothing is scheduled. Schedule a live exam to begin.</p>}
          <ul className="mt-3 divide-y divide-line">
            {next.map((l) => (
              <li key={l.id} className="py-3">
                <Link href={`/admin/live/${l.id}`} className="font-semibold underline underline-offset-4">{l.title}</Link>
                <p className="text-muted">
                  {l.startAt <= now ? `Open until ${formatIst(l.endAt)}` : `Opens ${formatIst(l.startAt)}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">Latest results</h2>
          {recent.length === 0 && <p className="mt-3 text-muted">Results appear here when students submit a live exam.</p>}
          <ul className="mt-3 divide-y divide-line">
            {recent.map((a) => (
              <li key={a.id} className="flex justify-between gap-4 py-3">
                <span>
                  <strong>{a.name}</strong>
                  <span className="block text-muted">{live.find((l) => l.id === a.liveId)?.title}</span>
                </span>
                <span className="font-bold tabular-nums">{a.score} / {a.max}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
