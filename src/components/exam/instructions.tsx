"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { loginOpen } from "@/lib/site";
import { formatIst, formatWait } from "@/lib/time";
import { markText } from "@/lib/exams";
import type { Lang, PaperMeta, TestRef } from "@/types";
import { useAccount } from "../account";
import { LoginLink } from "../login-link";
import { useNow } from "../use-now";
import { Marker, type Status } from "./marker";
import { SscMark } from "./ssc-mark";

export type Schedule = { startAt: number; endAt: number; now: number };

const states: [Status, string][] = [
  ["unseen", "You have not opened this question yet."],
  ["skipped", "You opened it but did not save an answer."],
  ["answered", "Your answer is saved and will be marked."],
  ["marked", "You want to come back to it. No answer is saved."],
  ["answered-marked", "Your answer is saved and will be marked, and you want to check it again."],
];

export function Instructions({
  testRef,
  meta,
  schedule,
  last,
  initialName = "",
  initialLang = "en",
  onBegin,
}: {
  testRef: TestRef;
  meta: PaperMeta;
  schedule?: Schedule;
  /** Shown when this test was already taken in this browser. */
  last?: React.ReactNode;
  initialName?: string;
  initialLang?: Lang;
  onBegin: (name: string, lang: Lang) => Promise<string | null>;
}) {
  const account = useAccount();
  const student = account?.student;
  const path = usePathname();
  const [typed, setName] = useState(initialName);
  const name = student?.name ?? typed;
  const [lang, setLang] = useState(initialLang);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const now = useNow(schedule?.now ?? 0);
  const waiting = schedule ? now < schedule.startAt : false;
  /** Why this visitor cannot start. The server checks the same again. */
  const locked = !loginOpen || !account || student?.phone ? null
    : student ? "profile"
    : testRef.kind === "live" || (account.guestTest && account.guestTest !== testRef.id) ? "login" : null;
  const closed = schedule ? now >= schedule.endAt : false;
  const standard = meta.screen === "standard";
  const save = standard ? "Save and next" : "Save & Next";
  const mark = { ssc: "Mark for Review", standard: "Mark for review and next", bank: "Mark for Review & Next", rail: "Mark for Review & Next" }[meta.screen];
  const ssc = meta.screen === "ssc";
  const total = meta.sections.reduce((t, s) => t + s.count, 0);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    start(async () => {
      try {
        const problem = await onBegin(name.trim(), lang);
        if (problem) setError(problem);
      } catch {
        setError("The test could not be opened. Check your internet connection and try again.");
      }
    });
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link href={meta.backHref} className="btn btn-plain gap-2 px-4">
        <ArrowLeft aria-hidden className="size-5" />
        Leave this page
      </Link>
      <h1 className="mt-5 text-3xl font-bold sm:text-4xl">{meta.title}</h1>
      <p className="mt-1 text-lg text-muted">{meta.subtitle}</p>
      {last}
      {meta.note && <p className="mt-4 rounded-md bg-[#fff3e6] px-4 py-3">{meta.note}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-4">
        {[
          ["Questions", total],
          ["Time", `${meta.minutes} minutes`],
          ["Correct answer", `+${markText(meta.marks)}`],
          ["Wrong answer", meta.negative ? `−${markText(meta.negative)}` : "No deduction"],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-8 text-2xl font-bold">Read before you start</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 text-lg leading-relaxed">
        <li>
          The clock starts when you press the start button. It does not stop if you close the page.{" "}
          {schedule ? "A live exam cannot be paused." : <>Press <strong>Pause</strong> first if you need a break.</>}
        </li>
        <li>The test is submitted by itself when the time ends.</li>
        {meta.sectionMinutes && (
          <li>
            Each section has <strong>{meta.sectionMinutes} minutes</strong>. The next one opens when that time ends, or
            when you press <strong>Submit section</strong>. You cannot return to an earlier section.
          </li>
        )}
        <li>
          Click the circle beside an option, then press <strong>{save}</strong>.
          An answer you do not save is not marked.
        </li>
        <li>
          {standard ? <>Press <strong>Skip</strong></> : "Use the question numbers"} to move on without answering, or press{" "}
          <strong>{mark}</strong> to return to a question later.
        </li>
        <li>Press <strong>Previous</strong> to go back one question, or use the question panel to open any question. You can change a saved answer until you submit.</li>
        <li>
          <strong>Save question</strong> keeps a question for later in Saved questions. It does not save your
          answer. Use <strong>Report</strong> to tell us about a mistake.
        </li>
        {schedule && (
          <li>
            This exam is open from {formatIst(schedule.startAt)} to {formatIst(schedule.endAt)}. If
            you join late, you may get less time. Solutions open after the exam closes.
          </li>
        )}
      </ol>

      <h2 className="mt-8 text-2xl font-bold">Question panel</h2>
      <ul className="mt-3 space-y-3">
        {(ssc ? states.filter(([status]) => status !== "skipped") : states).map(([status, text]) => (
          <li key={status} className="flex items-center gap-4">
            {ssc ? (
              <span className="w-9"><SscMark status={status}>1</SscMark></span>
            ) : (
              <Marker status={status} plum={!standard} className="size-9">1</Marker>
            )}
            <span>{ssc && status === "unseen" ? "You have not answered this question." : text}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-2xl font-bold">Subjects</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {meta.sections.map((s) => (
          <li key={s.name} className="flex justify-between gap-4 py-2.5">
            <span>{s.name}</span>
            <span className="tabular-nums">{s.count} questions</span>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-8 rounded-md bg-mist p-5 text-lg font-semibold">This live exam has ended.</p>
      ) : locked ? (
        <section className="mt-8 rounded-lg bg-mist p-5 sm:p-6">
          <h2 className="text-2xl font-bold">{locked === "profile" ? "One step is left" : "Log in to take this test"}</h2>
          <p className="mt-2 max-w-xl text-lg">
            {locked === "profile"
              ? "Add your mobile number and your exam. Then you can start this test."
              : testRef.kind === "live"
                ? "Live exams have a rank, so each student joins with an account. It is free."
                : "You have used your free test without a login. An account is free, and it keeps your reports on every device."}
          </p>
          {locked === "profile"
            ? <Link href={`/welcome?next=${encodeURIComponent(path)}`} className="btn btn-primary mt-5">Complete my profile</Link>
            : <LoginLink className="btn btn-primary mt-5">Log in with Google</LoginLink>}
        </section>
      ) : (
        <form onSubmit={submit} className="mt-8 rounded-lg bg-mist p-5 sm:p-6">
          {student ? <p>You are taking this test as <strong>{student.name}</strong>.</p> : <label className="block max-w-sm font-semibold">
            Your name
            <input
              required
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field font-normal"
            />
            <span className="mt-1 block text-sm font-normal text-muted">Shown to others in the ranking of this test.</span>
          </label>}
          {meta.hindi && (
            <label className="mt-5 block max-w-sm font-semibold">
              Language of the questions
              <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="field font-normal">
                <option value="en">English</option>
                <option value="hi" lang="hi">हिन्दी</option>
              </select>
              <span className="mt-1 block text-sm font-normal text-muted">You can change it at any time during the test.</span>
            </label>
          )}
          <label className="mt-5 flex items-start gap-3">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-brand"
            />
            I have read the instructions and I am ready to begin.
          </label>
          {error && <p role="alert" className="mt-4 font-semibold text-skip">{error}</p>}
          <button className="btn mt-5 bg-go text-white hover:bg-go-dark disabled:opacity-65" disabled={pending || !account || waiting || !agreed || !name.trim()}>
            {waiting && schedule
              ? `Starts in ${formatWait(schedule.startAt - now)}`
              : pending
                ? "Starting…"
                : "Start test"}
          </button>
        </form>
      )}
    </main>
  );
}
