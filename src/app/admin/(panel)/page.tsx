import { CalendarPlus, ChevronRight, CircleCheck, FileUp, Flag } from "lucide-react";
import Link from "next/link";
import { AdminHead } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { countPractice, listAffairs, listAttempts, listLive, listReports, tables } from "@/lib/store";
import { currentTime, formatIst, monthName, thisMonth } from "@/lib/time";

export default async function Dashboard() {
  const { username } = await requireAdmin();
  const [live, attempts, reports, affairs, practice, students] = await Promise.all([
    listLive(), listAttempts(), listReports(), listAffairs(), countPractice(), tables.students().estimatedDocumentCount(),
  ]);
  const now = currentTime();
  const month = thisMonth();
  const open = live.filter((l) => l.startAt <= now && now < l.endAt);
  const upcoming = live.filter((l) => now < l.startAt).sort((a, b) => a.startAt - b.startAt);
  const submitted = attempts.filter((a) => a.submittedAt);
  const recent = submitted.sort((a, b) => b.submittedAt! - a.submittedAt!).slice(0, 6);
  const next = [...open, ...upcoming].slice(0, 5);
  const reported = new Set(reports.map((r) => r.questionId)).size;

  const todo = [
    reported > 0 && {
      icon: Flag, href: "/admin/reports",
      title: reported === 1 ? "Check 1 reported question" : `Check ${reported} reported questions`,
      text: "Students found a problem in the question or its answer.",
    },
    next.length === 0 && {
      icon: CalendarPlus, href: "/admin/live/new",
      title: "Schedule the next live exam", text: "Students see no live exam on the website now.",
    },
    !affairs.some((a) => a.month === month) && {
      icon: FileUp, href: "/admin/current-affairs",
      title: `Upload ${monthName(month)} current affairs`, text: "This month has no PDF yet.",
    },
  ].filter((t) => !!t);

  return (
    <>
      <AdminHead title="Dashboard" text={`Logged in as ${username}`}>
        <Link href="/admin/live/new" className="btn btn-primary gap-2">
          <CalendarPlus aria-hidden className="size-5" /> Schedule live exam
        </Link>
      </AdminHead>

      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        {[
          ["Students with an account", students, "/admin/students"],
          ["Live exams open now", open.length, "/admin/live"],
          ["Students writing now", attempts.filter((a) => !a.submittedAt && a.deadline > now).length, "/admin/results"],
          ["Live tests submitted", submitted.length, "/admin/results"],
          ["Practice tests submitted", practice, "/admin/scores"],
        ].map(([label, value, href]) => (
          <div key={label} className="panel relative flex flex-col justify-between gap-3 p-4 transition-colors hover:border-ink last:odd:col-span-2 sm:p-5 xl:last:odd:col-span-1">
            <dt><Link href={String(href)} className="after:absolute after:inset-0">{label}</Link></dt>
            <dd className="font-heading text-3xl font-bold tabular-nums sm:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8">
        <h2 className="text-xl font-bold">To do</h2>
        {todo.length === 0 ? (
          <p className="panel mt-3 flex items-center gap-3 p-5">
            <CircleCheck aria-hidden className="size-6 text-done" /> Nothing is waiting for you.
          </p>
        ) : (
          <ul className="panel mt-3 divide-y divide-line">
            {todo.map(({ icon: Icon, href, title, text }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-4 p-4 transition-colors hover:bg-ivory sm:px-5">
                  <Icon aria-hidden className="size-6 shrink-0 text-pulse-dark" />
                  <span className="min-w-0 flex-1">
                    <strong className="block">{title}</strong>
                    <span className="text-muted">{text}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Open and upcoming exams</h2>
          <ul className="panel mt-3 divide-y divide-line">
            {next.length === 0 && <li className="p-5 text-muted">Nothing is scheduled.</li>}
            {next.map((l) => (
              <li key={l.id} className="p-4 sm:px-5">
                <Link href={`/admin/live/${l.id}`} className="font-semibold underline underline-offset-4">{l.title}</Link>
                <p className={l.startAt <= now ? "font-semibold text-done" : "text-muted"}>
                  {l.startAt <= now ? `Open until ${formatIst(l.endAt)}` : `Opens ${formatIst(l.startAt)}`}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">Latest live results</h2>
          <ul className="panel mt-3 divide-y divide-line">
            {recent.length === 0 && <li className="p-5 text-muted">Results appear here when students submit a live exam.</li>}
            {recent.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 p-4 sm:px-5">
                <span className="min-w-0">
                  <strong className="block truncate">{a.name}</strong>
                  <span className="block truncate text-muted">{live.find((l) => l.id === a.liveId)?.title}</span>
                </span>
                <span className="shrink-0 font-bold tabular-nums">{a.score} / {a.max}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
