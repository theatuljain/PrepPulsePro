"use client";

import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { mainSubjects, markText, type Exam, type Stage } from "@/lib/exams";
import { categoryHref, categoryLabel } from "@/lib/catalog";
import type { LiveItem } from "@/lib/live-items";
import { stageTests } from "@/lib/tests";
import { useCatalog } from "./catalog-context";
import { ExamPattern } from "./exam-pattern";
import { HubHead } from "./hub-head";
import { LiveList } from "./live-list";
import { TestRow } from "./test-row";

const views = { mock: "Mock tests", pyq: "Previous year papers", about: "Exam pattern" };
const kinds = { sectional: "Sectional", full: "Full papers", live: "Live tests" };

type Choice = {
  exam: Exam;
  stage: Stage;
  view: keyof typeof views;
  kind: keyof typeof kinds;
  year: number | null;
};

const listeners = new Set<() => void>();
const memory: Record<string, string> = {};
const keyOf = (category: string) => `ppp:hub:${category}`;

function read(category: string) {
  try {
    return sessionStorage.getItem(keyOf(category)) ?? memory[category] ?? "";
  } catch {
    return memory[category] ?? "";
  }
}

function store(category: string, raw: string) {
  memory[category] = raw;
  try {
    sessionStorage.setItem(keyOf(category), raw);
  } catch {
    // Private browsing can block storage. The choice then lasts until the page closes.
  }
  listeners.forEach((l) => l());
}

/** The choices stay in the tab, not in the address, so coming back from a test keeps your place. */
function write(category: string, exam: string, stage: string, view: string, kind: string, year: number | null) {
  store(category, [exam, stage, view, kind, year ?? ""].join("|"));
}

function parse(exams: Exam[], raw: string): Choice {
  const [examSlug, stageSlug, view, kind, year] = raw.split("|");
  const exam = exams.find((e) => e.slug === examSlug) ?? exams[0];
  return {
    exam,
    stage: exam.stages.find((s) => s.slug === stageSlug) ?? exam.stages[0],
    view: view in views ? (view as Choice["view"]) : "mock",
    kind: kind in kinds ? (kind as Choice["kind"]) : "sectional",
    year: Number(year) || null,
  };
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function useChoice(category: string, exams: Exam[]) {
  const raw = useSyncExternalStore(subscribe, () => read(category), () => null);
  const only = exams.length === 1;
  const choice = parse(exams, raw || "|||");
  const pick = (patch: Partial<Choice>) => {
    const next = { ...choice, ...patch };
    const stage = next.exam.stages.includes(next.stage) ? next.stage : next.exam.stages[0];
    write(category, next.exam.slug, stage.slug, next.view, next.kind, next.year);
  };
  // With a single exam there is nothing to choose.
  /** null while the page is loading, false until the student chooses an exam. */
  return [choice, pick, raw === null ? null : only || raw !== ""] as const;
}

const frame = "max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8";

/** Every test of one category on one page. Only opening a test leaves it. */
export function TestHub({ category, live, now }: { category: string; live: LiveItem[]; now: number }) {
  const { categories, exams: all, subjects } = useCatalog();
  const exams = useMemo(() => all.filter((e) => e.category === category), [all, category]);
  const [{ exam, stage, view, kind, year: wantedYear }, pick, chosen] = useChoice(category, exams);
  const title = categories.find((c) => c.slug === category)?.name ?? "";
  const label = categoryLabel(title);

  // Links such as /exams/ssc?exam=chsl choose an exam, then the address goes back to /exams/ssc.
  // This runs before the page is drawn, so the earlier exam does not flash first.
  useLayoutEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.has("choose")) {
      store(category, "");
      window.history.replaceState(null, "", categoryHref(category));
      return;
    }
    const wanted = exams.find((e) => e.slug === query.get("exam"));
    if (!wanted) return;
    const old = parse(exams, read(category) || "|||");
    write(category, wanted.slug, query.get("stage") ?? "", query.get("view") ?? old.view, query.get("kind") ?? old.kind, old.year);
    window.history.replaceState(null, "", categoryHref(category));
  }, [category, exams]);

  const name = `${exam.name} ${stage.name}`;
  const lists = stageTests(exam, stage);
  // Another exam may have no paper of the year that was chosen.
  const year = lists.pyq.some((p) => p.year === wantedYear) ? wantedYear : null;
  // Previous years have no live tests, so that choice falls back to Sectional here.
  const pyqKind = kind === "full" ? "full" : "sectional";
  const years = lists.pyq.filter((p) => !year || p.year === year);
  const liveHere = live.filter((l) => l.exam === exam.slug && l.stage === stage.slug);
  const kindCount = { sectional: lists.sectional.length, full: lists.full.length, live: liveHere.length };

  const head = (
    <HubHead
      title={chosen === false ? `Which ${label} exam are you preparing for?` : chosen ? `${exam.name} mock tests and papers` : `${label} mock tests`}
      text={chosen ? `${exam.fullName}. ${exam.eligibility} needed.` : "Pick your exam and paper. Its mock tests, previous year papers and pattern open right here."}
      exams={exams.map((e) => ({ id: e.slug, name: e.name.replace(`${title} `, "") }))}
      active={chosen ? exam.slug : null}
      onPick={(id) => (id ? pick({ exam: exams.find((e) => e.slug === id) }) : store(category, ""))}
    />
  );

  if (!chosen) {
    return (
      <div className={frame}>
        {head}
        {chosen === false && <Chooser exams={exams} label={label} onPick={(e, s) => pick({ exam: e, stage: s })} />}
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
              ) : lists[kind].length === 0 ? (
                <p className="mt-4 rounded-2xl border border-line bg-white p-6">There is no test of this kind yet. See the other tabs.</p>
              ) : (
                <ul className="mt-4 space-y-3.5">
                  {lists[kind].map((t) => <TestRow key={t.id} test={t} />)}
                </ul>
              )}
            </>
          )}
          {view === "pyq" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Pills
                  label="Kind of paper"
                  options={[
                    ["sectional", `${kinds.sectional} (${years.reduce((n, p) => n + p.sectional.length, 0)})`],
                    ["full", `${kinds.full} (${years.reduce((n, p) => n + p.full.length, 0)})`],
                  ]}
                  active={pyqKind}
                  onPick={(v) => pick({ kind: v as Choice["kind"] })}
                />
                <label className="flex items-center gap-3 font-semibold">
                  Year
                  <select
                    value={year ?? ""}
                    onChange={(e) => pick({ year: Number(e.target.value) || null })}
                    className="min-h-11 rounded-full border border-line bg-white px-4 font-semibold hover:border-brand"
                  >
                    <option value="">All years</option>
                    {lists.pyq.map((p) => <option key={p.year} value={p.year}>{p.year}</option>)}
                  </select>
                </label>
              </div>
              {pyqKind === "full" ? (
                <ul className="mt-4 space-y-3.5">
                  {years.flatMap((p) => p.full).map((t) => <TestRow key={t.id} test={t} />)}
                </ul>
              ) : (
                years.filter((p) => p.sectional.length > 0).map((p) => (
                  <section key={p.year} className="mt-5">
                    <h2 className="text-xl font-bold">{p.year}</h2>
                    <ul className="mt-2.5 space-y-3.5">
                      {p.sectional.map((t) => <TestRow key={t.id} test={t} />)}
                    </ul>
                  </section>
                ))
              )}
              <p className="mt-4 text-muted">
                Papers with “style” in the name have sample questions. They are not the official questions.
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
              ["Correct answer", `+${markText(stage.marks)}`],
              ["Wrong answer", stage.negative ? `−${markText(stage.negative)}` : "No deduction"],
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
            {mainSubjects(stage).map(({ key, name }) => (
              <details key={key}>
                <summary className="cursor-pointer py-2.5 font-medium">{name}</summary>
                <p className="pb-3 text-muted">{subjects.find((s) => s.slug === key)?.topics.join(", ")}</p>
              </details>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Asks for the exam and the paper, both in one click. */
function Chooser({ exams, label, onPick }: { exams: Exam[]; label: string; onPick: (exam: Exam, stage: Stage) => void }) {
  return (
    <section aria-label={`${label} exams`}>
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
