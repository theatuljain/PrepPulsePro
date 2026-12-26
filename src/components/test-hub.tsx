"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  exams, findExam, FULL_SETS, fullSectionCount, pyqYears, SECTIONAL, sectionalSubjects, subjects, topics,
  type Exam, type Stage,
} from "@/lib/exams";
import type { LiveItem } from "@/lib/live-items";
import { ExamPattern } from "./exam-pattern";
import { HubHead } from "./hub-head";
import { LiveList } from "./live-list";
import { TestRow, type TestItem } from "./test-row";

const views = { mock: "Mock tests", pyq: "Previous year papers", about: "Exam pattern" };
const kinds = { sectional: "Subject tests", full: "Full papers", live: "Live tests" };

type Choice = {
  exam: Exam;
  stage: Stage;
  view: keyof typeof views;
  kind: keyof typeof kinds;
  year: number | null;
};

const KEY = "ppp:hub";
const listeners = new Set<() => void>();
let memory = "";

function read() {
  try {
    return sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function store(raw: string) {
  memory = raw;
  try {
    sessionStorage.setItem(KEY, raw);
  } catch {
    // Private browsing can block storage. The choice then lasts until the page closes.
  }
  listeners.forEach((l) => l());
}

/** The choices stay in the tab, not in the address, so coming back from a test keeps your place. */
function write(exam: string, stage: string, view: string, kind: string, year: number | null) {
  store([exam, stage, view, kind, year ?? ""].join("|"));
}

function parse(raw: string): Choice {
  const [examSlug, stageSlug, view, kind, year] = raw.split("|");
  const exam = findExam(examSlug) ?? exams[0];
  return {
    exam,
    stage: exam.stages.find((s) => s.slug === stageSlug) ?? exam.stages[0],
    view: view in views ? (view as Choice["view"]) : "mock",
    kind: kind in kinds ? (kind as Choice["kind"]) : "sectional",
    year: pyqYears.find((y) => y === Number(year)) ?? null,
  };
}

function useChoice() {
  const raw = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => null,
  );
  const choice = parse(raw || "|||");
  const pick = (patch: Partial<Choice>) => {
    const next = { ...choice, ...patch };
    const stage = next.exam.stages.includes(next.stage) ? next.stage : next.exam.stages[0];
    write(next.exam.slug, stage.slug, next.view, next.kind, next.year);
  };
  /** null while the page is loading, false until the student chooses an exam. */
  return [choice, pick, raw === null ? null : raw !== ""] as const;
}

const frame = "max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8";

/** Every SSC test on one page. Only opening a test leaves it. */
export function TestHub({ live, now }: { live: LiveItem[]; now: number }) {
  const [{ exam, stage, view, kind, year }, pick, chosen] = useChoice();

  // Links such as /exams/ssc?exam=chsl choose an exam, then the address goes back to /exams/ssc.
  // This runs before the page is drawn, so the earlier exam does not flash first.
  useLayoutEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.has("choose")) {
      store("");
      window.history.replaceState(null, "", "/exams/ssc");
      return;
    }
    const wanted = findExam(query.get("exam") ?? "");
    if (!wanted) return;
    const old = parse(read() || "|||");
    write(wanted.slug, query.get("stage") ?? "", query.get("view") ?? old.view, query.get("kind") ?? old.kind, old.year);
    window.history.replaceState(null, "", "/exams/ssc");
  }, []);

  const base = `${exam.slug}.${stage.slug}`;
  const name = `${exam.name} ${stage.name}`;
  const fullCount = fullSectionCount(stage) * stage.subjects.length;
  const full = { questions: fullCount, marks: fullCount * stage.marks, minutes: stage.minutes };
  const lists: Record<"sectional" | "full", TestItem[]> = {
    sectional: sectionalSubjects(stage).map((key) => ({
      id: `${base}.sectional.${key}`,
      title: subjects[key],
      note: stage.subjects.includes(key) ? undefined : "Extra practice. Not part of this paper.",
      questions: SECTIONAL.questions,
      marks: SECTIONAL.questions * stage.marks,
      minutes: SECTIONAL.minutes,
    })),
    full: FULL_SETS.map((n) => ({ id: `${base}.full.${n}`, title: `${name} full mock test ${n}`, ...full })),
  };
  const papers = pyqYears
    .filter((y) => !year || y === year)
    .toReversed()
    .map((y) => ({ id: `${base}.pyq.${y}`, title: `${name} ${y} style paper`, ...full }));
  const liveHere = live.filter((l) => l.exam === exam.slug && l.stage === stage.slug);
  const kindCount = { sectional: lists.sectional.length, full: lists.full.length, live: liveHere.length };

  const head = (
    <HubHead
      title={chosen === false ? "Which SSC exam are you preparing for?" : chosen ? `${exam.name} mock tests and papers` : "SSC mock tests"}
      text={chosen ? `${exam.fullName}. ${exam.eligibility} needed.` : "Pick your exam and paper. Its mock tests, previous year papers and pattern open right here."}
      exams={exams.map((e) => ({ id: e.slug, name: e.name.replace("SSC ", "") }))}
      active={chosen ? exam.slug : null}
      onPick={(id) => (id ? pick({ exam: findExam(id) }) : store(""))}
    />
  );

  if (!chosen) {
    return (
      <div className={frame}>
        {head}
        {chosen === false && <Chooser onPick={(e, s) => pick({ exam: e, stage: s })} />}
      </div>
    );
  }

  return (
    <div className={frame}>
      {head}

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        {exam.stages.length > 1 && (
          <div role="group" aria-label="Stage" className="flex rounded-xl border border-line bg-white p-1">
            {exam.stages.map((s) => (
              <button
                key={s.slug}
                aria-pressed={s === stage}
                onClick={() => pick({ stage: s })}
                className={`min-h-10 rounded-lg px-4 font-semibold transition-colors ${
                  s === stage ? "bg-brand text-white" : "hover:bg-mist"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
        <Underlined label="Type of practice" options={views} active={view} onPick={(v) => pick({ view: v })} />
      </div>

      <div className="mt-5 grid items-start gap-6 xl:grid-cols-[1fr_18rem]">
        <section aria-live="polite" className="min-w-0">
          {view === "mock" && (
            <>
              <Pills
                label="Kind of mock test"
                options={Object.entries(kinds).map(([value, label]) => [
                  value,
                  `${label} (${kindCount[value as Choice["kind"]]})`,
                ])}
                active={kind}
                onPick={(v) => pick({ kind: v as Choice["kind"] })}
              />
              {kind === "live" ? (
                <LiveList exams={liveHere} now={now} emptyText={`No live test is scheduled for ${name}`} />
              ) : (
                <ul className="mt-4 space-y-3.5">
                  {lists[kind].map((t) => <TestRow key={t.id} test={t} />)}
                </ul>
              )}
            </>
          )}
          {view === "pyq" && (
            <>
              <Pills
                label="Year"
                options={[["", "All years"], ...pyqYears.toReversed().map((y): [string, string] => [`${y}`, `${y}`])]}
                active={year ? `${year}` : ""}
                onPick={(v) => pick({ year: v ? Number(v) : null })}
              />
              <ul className="mt-4 space-y-3.5">
                {papers.map((t) => <TestRow key={t.id} test={t} />)}
              </ul>
              <p className="mt-4 text-muted">
                These are sample questions in the style of each year. They are not the official SSC questions.
              </p>
            </>
          )}
          {view === "about" && <ExamPattern exam={exam} stage={stage} />}
        </section>

        <aside className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold">{name}</h2>
          <p className="text-muted">{stage.official}</p>
          <dl className="mt-3 divide-y divide-line">
            {[
              ["Correct answer", `+${stage.marks}`],
              ["Wrong answer", stage.negative ? `−${stage.negative}` : "No deduction"],
              ["Real exam time", stage.duration],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-3 font-bold">Topics to revise</h3>
          <div className="mt-1 divide-y divide-line">
            {stage.subjects.map((key) => (
              <details key={key}>
                <summary className="cursor-pointer py-2.5 font-medium">{subjects[key]}</summary>
                <p className="pb-3 text-muted">{topics[key].join(", ")}</p>
              </details>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Asks for the exam and the paper, both in one click. */
function Chooser({ onPick }: { onPick: (exam: Exam, stage: Stage) => void }) {
  return (
    <section aria-label="SSC exams">
      <ul className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {exams.map((e) => (
          <li key={e.slug} className="card relative flex flex-col p-5">
            <h2 className="text-xl font-bold">
              {/* The whole box opens the exam with its first paper. */}
              <button onClick={() => onPick(e, e.stages[0])} className="after:absolute after:inset-0 after:rounded-2xl">
                {e.name}
              </button>
            </h2>
            <p className="mt-1 flex-1 text-muted">
              {e.fullName}. {e.eligibility} needed.
            </p>
            <div role="group" aria-label={`${e.name} paper`} className="relative mt-4 flex flex-wrap gap-2.5">
              {e.stages.map((s) => (
                <button key={s.slug} onClick={() => onPick(e, s)} aria-label={`${e.name} ${s.name}`} className="btn btn-primary flex-1">
                  {s.name}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Underlined<T extends string>({
  label,
  options,
  active,
  onPick,
}: {
  label: string;
  options: Record<T, string>;
  active: T;
  onPick: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-6">
      {(Object.entries(options) as [T, string][]).map(([value, text]) => (
        <button
          key={value}
          aria-pressed={active === value}
          onClick={() => onPick(value)}
          className={`min-h-11 border-b-3 text-lg font-semibold ${
            active === value ? "border-pulse" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Pills({
  label,
  options,
  active,
  onPick,
}: {
  label: string;
  options: [string, string][];
  active: string;
  onPick: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([value, text]) => (
        <button
          key={value}
          aria-pressed={active === value}
          onClick={() => onPick(value)}
          className={`min-h-11 rounded-full border px-4 font-semibold transition-colors ${
            active === value ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
