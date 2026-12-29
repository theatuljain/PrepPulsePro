"use client";

import Link from "next/link";
import { categoryHref } from "@/lib/catalog";
import type { Exam } from "@/lib/exams";
import { percent, streak, subjectAccuracy } from "@/lib/progress";
import { loginOpen } from "@/lib/site";
import { stageTests } from "@/lib/tests";
import { formatIst } from "@/lib/time";
import type { TestRecord } from "@/types";
import { useAccount } from "./account";
import { useCatalog } from "./catalog-context";
import { num } from "./exam/session";
import { LoginLink } from "./login-link";
import { useStored } from "./stored";
import { useRunning } from "./use-running";

const box = "rounded-2xl border border-line bg-white";

export function DashboardView({ live }: { live: React.ReactNode }) {
  const account = useAccount();
  const history = useStored("ppp:history");
  const running = useRunning();
  const { exams } = useCatalog();
  const student = account?.student;
  // The exam from the profile, or the one of the newest test.
  const exam = exams.find((e) => e.slug === student?.target) ?? exams.find((e) => e.slug === history?.[0]?.exam);

  return (
    <>
      <div className="dots rounded-3xl p-5 text-white sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
          {student ? `Hello, ${student.name.split(" ")[0]}` : "Dashboard"}
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-[#d3e3df]">
          {exam ? `Your ${exam.name} preparation in one place.` : "Your preparation in one place."}
        </p>
        {exam && <Link href={`${categoryHref(exam.category)}?exam=${exam.slug}`} className="btn btn-pulse mt-5">Open {exam.name} tests</Link>}
      </div>

      {loginOpen && account && !student?.phone && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fdf1d8] p-5">
          <p className="max-w-2xl text-lg">
            {student ? "Add your mobile number and your exam to finish your account." : "Your reports are only in this browser now. Log in to keep them on every device."}
          </p>
          {student ? <Link href="/welcome" className="btn btn-primary">Complete my profile</Link> : <LoginLink className="btn btn-primary">Log in with Google</LoginLink>}
        </section>
      )}

      {running.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold">Continue your test</h2>
          <ul className={`mt-3 divide-y divide-line ${box}`}>
            {running.map((r) => (
              <li key={`${r.test.kind}.${r.test.id}`} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h3 className="text-lg font-bold">{r.title}</h3>
                  <p className="text-muted">{r.subtitle}</p>
                  <p>{r.answered} of {r.total} answered. {r.paused ? "The clock is paused." : "The clock is running."}</p>
                </div>
                <Link href={r.test.kind === "live" ? `/live/${r.test.id}` : `/test/${r.test.id}`} aria-label={`Resume ${r.title}`} className="btn btn-pulse">Resume</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!history ? <p className="mt-6">Opening your dashboard…</p> : history.length === 0 ? (
        <section className={`mt-8 p-6 sm:p-8 ${box}`}>
          <h2 className="text-xl font-bold">Start with one test</h2>
          <p className="mt-1 text-muted">Your scores, weak subjects and daily streak appear here after your first test.</p>
          <Link href="/free-mock" className="btn btn-primary mt-5">See free mock tests</Link>
        </section>
      ) : (
        <Progress history={history} exam={exam} />
      )}

      <section className="mt-8 max-w-3xl">
        <h2 className="text-2xl font-bold">Next live exam</h2>
        {live}
      </section>
    </>
  );
}

function Progress({ history, exam }: { history: TestRecord[]; exam?: Exam }) {
  const correct = history.reduce((t, r) => t + r.correct, 0);
  const answered = correct + history.reduce((t, r) => t + r.wrong, 0);
  const days = streak(history);
  const subjects = subjectAccuracy(history);
  return (
    <>
      <dl className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          ["Tests taken", `${history.length}`],
          ["Accuracy", answered ? `${percent(correct, answered)}%` : "–"],
          ["Daily streak", `${days} ${days === 1 ? "day" : "days"}`],
        ].map(([label, value]) => (
          <div key={label} className={`flex flex-col justify-between p-4 sm:p-5 ${box}`}>
            <dt className="text-muted">{label}</dt>
            <dd className="mt-1 font-heading text-xl font-extrabold tabular-nums sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid items-start gap-8 xl:grid-cols-2">
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="text-2xl font-bold">Your last scores</h2>
            <Link href="/reports" className="flex min-h-11 items-center font-semibold underline underline-offset-4">All reports</Link>
          </div>
          <Scores records={history.slice(0, 10).toReversed()} />
        </section>
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="text-2xl font-bold">Weak subjects</h2>
            {loginOpen && <Link href="/mistakes" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Practise my mistakes</Link>}
          </div>
          {subjects.length === 0 ? (
            <p className={`mt-3 p-5 text-muted ${box}`}>Answer a few more questions to see which subject needs work.</p>
          ) : (
            <ul className={`mt-3 divide-y divide-line ${box}`}>
              {subjects.slice(0, 4).map((s) => {
                const test = exam?.stages.flatMap((stage) => stageTests(exam, stage).sectional).find((t) => t.title === s.name);
                return (
                  <li key={s.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5">
                    <div className="min-w-0 flex-1 basis-48">
                      <div className="flex justify-between gap-4">
                        <h3 className="font-bold">{s.name}</h3>
                        <p className="shrink-0 tabular-nums">{s.accuracy}% correct</p>
                      </div>
                      <div aria-hidden className="mt-2 h-2.5 overflow-hidden rounded-full bg-mist">
                        <span className="block h-full rounded-full bg-brand-dark" style={{ width: `${s.accuracy}%` }} />
                      </div>
                      <p className="mt-1.5 text-sm text-muted">{s.correct} of {s.answered} answers were correct</p>
                    </div>
                    {test && <Link href={`/test/${test.id}`} aria-label={`Practise ${s.name}`} className="btn btn-plain px-4">Practise</Link>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

/** One bar for each test, oldest first. Marks below zero count as an empty bar, and the label shows the real score. */
function Scores({ records }: { records: TestRecord[] }) {
  return (
    <div className={`mt-3 p-5 ${box}`}>
      <p className="text-sm text-muted">Score in percent, oldest test first</p>
      <ol className="mt-8 flex h-44 items-end gap-0.5 border-b border-[#8b9592] sm:gap-2">
        {records.map((r, i) => {
          const value = Math.min(Math.max(percent(r.score, r.max), 0), 100);
          return (
            <li key={r.id ?? r.at} tabIndex={0} className="group relative flex h-full min-w-0 flex-1 items-end justify-center">
              <span aria-hidden className="relative w-full max-w-9 rounded-t-sm bg-brand-dark group-hover:bg-pulse-dark group-focus:bg-pulse-dark" style={{ height: `max(${value}%, 2px)` }}>
                {/* Only the newest bar has a number all the time. The others show it when they are pointed at. */}
                {i === records.length - 1 && <span className="absolute inset-x-0 -top-6 text-center text-sm font-bold tabular-nums">{value}%</span>}
              </span>
              <span className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden w-52 rounded-lg bg-ink px-3 py-2 text-sm text-white group-hover:block group-focus:block ${i < records.length / 2 ? "left-0" : "right-0"}`}>
                <strong className="block">{r.title}</strong>
                {num(r.score)} of {num(r.max)} marks, {value}%
                <span className="block text-[#d3e3df]">{formatIst(r.at)}</span>
              </span>
              <span className="sr-only">{r.title}: {num(r.score)} of {num(r.max)} marks, {formatIst(r.at)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
