"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import type { ExamScreen, Paper } from "@/types";
import { Marker, statusLabel, type Status } from "./marker";
import { statusOf, type Session } from "./session";
import { tally } from "./use-exam";

export type Skin = Exclude<ExamScreen, "ssc">;

type Look = {
  root: string;
  header: string;
  title: string;
  subtitle: string;
  action: string;
  timer: string;
  timerLow: string;
  tabs: string;
  tab: string;
  tabOn: string;
  tabOff: string;
  footer: string;
  aside: string;
  sectionName: string;
  grid: string;
  plain: string;
  mark: string;
  main: string;
  submit: string;
};

const ion = {
  root: "bg-white font-[Arial,Helvetica,var(--font-hindi),sans-serif] text-[#222]",
  subtitle: "text-white/80",
  action: "min-h-10 px-1.5 text-sm text-white underline-offset-4 hover:underline disabled:opacity-50",
  tabs: "flex-wrap items-center gap-1.5 border-b border-[#bcbcbc] bg-[#f3f3f3] px-3 py-1.5 sm:flex-nowrap",
  footer: "border-t border-[#bcbcbc] bg-white",
  aside: "border-l border-[#8a8a8a] bg-[#e5f3fb]",
  plain: "min-h-10 rounded-sm border border-[#a9a9a9] bg-white px-3.5 text-sm font-semibold hover:bg-[#eaf4fc] disabled:opacity-50",
  mark: "min-h-10 rounded-sm border border-[#a9a9a9] bg-white px-3.5 text-sm font-semibold hover:bg-[#eaf4fc]",
};

export const looks: Record<Skin, Look> = {
  // The first PrepPulsePro screen, for every exam without a look of its own.
  standard: {
    root: "bg-white",
    header: "border-b border-line",
    title: "text-lg",
    subtitle: "text-muted",
    action: "btn btn-plain px-3",
    timer: "rounded-md bg-ink px-3 py-1 text-white",
    timerLow: "rounded-md bg-skip px-3 py-1 text-white",
    tabs: "border-b border-line bg-mist",
    tab: "min-h-11 border-r border-line px-4 font-medium",
    tabOn: "bg-brand text-white",
    tabOff: "enabled:hover:bg-white",
    footer: "border-t border-line bg-mist",
    aside: "border-l border-line bg-white",
    sectionName: "px-4 pt-4 font-bold",
    grid: "p-4 pt-3",
    plain: "btn btn-plain px-3",
    mark: "btn bg-mark px-4 text-black hover:bg-[#e6bf00]",
    main: "btn bg-done px-6 text-white hover:bg-ink",
    submit: "btn btn-primary w-full",
  },
  // Banking: dark header, a tab for each section and a clock for each section.
  bank: {
    ...ion,
    header: "bg-[#363636]",
    title: "font-[inherit]! text-[#f7f64e]",
    timer: "text-[#222]",
    timerLow: "text-[#c4161c]",
    tab: "min-h-9 rounded-sm border px-3 text-sm font-semibold",
    tabOn: "border-[#2d70b6] bg-[#2d70b6] text-white",
    tabOff: "border-[#8fb6dc] bg-white text-[#1f5c99] enabled:hover:bg-[#e5f3fb] disabled:text-[#777]",
    sectionName: "bg-[#4e85c5] px-3 py-2 font-[inherit]! text-sm font-bold text-white",
    grid: "p-3",
    main: "min-h-10 rounded-sm bg-[#0c7cd5] px-5 text-sm font-semibold text-white hover:bg-[#0a63aa]",
    submit: "min-h-10 w-full rounded-sm bg-[#38aae9] px-5 text-sm font-bold text-[#10202b] hover:bg-[#1f97d8]",
  },
  // Railway: blue header, one list of questions for the whole paper.
  rail: {
    ...ion,
    header: "bg-[#1f4e8c]",
    title: "font-[inherit]! text-white",
    timer: "rounded-sm bg-white px-3 py-0.5 text-[#1b1b1b]",
    timerLow: "rounded-sm bg-white px-3 py-0.5 text-[#c4161c]",
    tab: "", tabOn: "", tabOff: "",
    sectionName: "bg-[#1f4e8c] px-3 py-2 font-[inherit]! text-sm font-bold text-white",
    grid: "p-3",
    main: "min-h-10 rounded-sm bg-[#1f7a3d] px-5 text-sm font-semibold text-white hover:bg-[#175e2f]",
    submit: "min-h-10 w-full rounded-sm bg-[#1f4e8c] px-5 text-sm font-bold text-white hover:bg-[#163a69]",
  },
};

export type Action = { label: string; onClick?: () => void; href?: string; disabled?: boolean; wideOnly?: boolean };

const legend: Status[] = ["answered", "skipped", "marked", "answered-marked", "unseen"];
const ionLabels: Record<Status, string> = {
  ...statusLabel,
  skipped: "Not Answered",
  unseen: "Not Visited",
  marked: "Marked for Review",
  "answered-marked": "Answered & Marked for Review",
};

/** Exam screen for every exam except SSC. The test and its solutions fill the same slots. */
export function ExamFrame({
  skin,
  title,
  session,
  paper,
  current,
  section,
  actions,
  clock,
  onSection,
  locked,
  onPick,
  faded,
  top,
  info,
  footer,
  asideFooter,
  panel,
  setPanel,
  scroll,
  children,
}: {
  skin: Skin;
  title: string;
  session: Session;
  paper: Paper;
  current: number;
  section: number;
  actions: Action[];
  clock: { label: string; value: string; low?: boolean; timer?: boolean };
  onSection: (section: number) => void;
  /** Sections that cannot be opened now. */
  locked?: (section: number) => boolean;
  onPick: (index: number) => void;
  /** Questions to show in a lighter colour. */
  faded?: (index: number) => boolean;
  /** A row above the question. */
  top?: React.ReactNode;
  info: React.ReactNode;
  footer: React.ReactNode;
  asideFooter?: React.ReactNode;
  panel: boolean;
  setPanel: (open: boolean) => void;
  scroll: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const look = looks[skin];
  const standard = skin === "standard";
  // The railway paper is one list, without sections.
  const whole = skin === "rail";
  const flat = paper.paper.flatMap((s, i) => s.questions.map((q) => ({ id: q.id, section: i })));
  const counts = tally(session, flat.map((f) => f.id));
  const labels = standard ? statusLabel : ionLabels;

  const time = (
    <p role={clock.timer ? "timer" : undefined} className={`shrink-0 text-center ${clock.low ? look.timerLow : look.timer}`}>
      <span className={skin === "bank" ? "text-sm" : "block text-xs"}>{clock.label}{skin === "bank" && ": "}</span>
      <span className={`leading-tight font-bold tabular-nums ${skin === "bank" ? "text-lg" : "text-xl"}`}>{clock.value}</span>
    </p>
  );

  return (
    <div className={`flex h-dvh flex-col ${look.root}`}>
      <header className={`flex items-center justify-between gap-4 px-4 py-2 ${look.header}`}>
        <div className="min-w-0">
          <h1 className={`truncate font-bold ${look.title}`}>{title}</h1>
          <p className={`truncate text-sm ${look.subtitle}`}>{paper.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {actions.map((a) => {
            const shape = `${look.action} ${a.wideOnly ? "hidden lg:inline-flex lg:items-center" : ""}`;
            return a.href ? (
              <Link key={a.label} href={a.href} className={`${shape} ${standard ? "" : "content-center"}`}>{a.label}</Link>
            ) : (
              <button key={a.label} disabled={a.disabled} onClick={a.onClick} className={shape}>{a.label}</button>
            );
          })}
          {skin !== "bank" && time}
        </div>
      </header>

      {!whole && (
        <div className={`flex shrink-0 ${look.tabs} ${standard ? "" : "justify-between"}`}>
          <nav aria-label="Subjects" className={`flex min-w-0 overflow-x-auto ${standard ? "" : "gap-1.5"}`}>
            {paper.paper.map((s, i) => {
              const c = tally(session, s.questions.map((x) => x.id));
              return (
                <button
                  key={s.key}
                  aria-current={i === section ? "true" : undefined}
                  disabled={locked?.(i)}
                  onClick={() => onSection(i)}
                  className={`shrink-0 ${look.tab} ${i === section ? look.tabOn : look.tabOff}`}
                >
                  {s.name}
                  {standard && (
                    <span className="tabular-nums"> ({c.answered + c["answered-marked"]}/{s.questions.length})</span>
                  )}
                </button>
              );
            })}
          </nav>
          {skin === "bank" && time}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          {top}
          <div className={`flex flex-wrap items-center justify-between gap-x-4 border-b px-4 py-1.5 sm:px-6 ${standard ? "border-line" : "border-[#cfcfcf]"}`}>
            <h2 className={`font-bold ${standard ? "text-lg" : "font-[inherit]!"}`}>
              {standard ? "Question" : "Question No."} {current + 1}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 text-sm">
              {info}
              <button onClick={() => setPanel(true)} className="min-h-11 font-semibold underline underline-offset-4 lg:hidden">
                All questions
              </button>
            </div>
          </div>
          <div ref={scroll} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
          <div className={`p-3 sm:px-6 ${look.footer}`}>{footer}</div>
        </main>

        {panel && (
          <button aria-label="Close question panel" className="fixed inset-0 z-10 bg-ink/50 lg:hidden" onClick={() => setPanel(false)} />
        )}
        <aside
          aria-label="Question panel"
          className={`${panel ? "flex" : "hidden"} fixed inset-y-0 right-0 z-20 w-80 max-w-[88vw] flex-col lg:static lg:flex ${look.aside}`}
        >
          <div className={`flex items-center justify-between gap-3 border-b px-4 py-2 ${standard ? "border-line" : "border-[#bcbcbc] bg-white"}`}>
            {!standard && <UserRound aria-hidden className="size-12 shrink-0 border border-[#bcbcbc] bg-[#eee] p-1.5 text-[#7a7a7a]" />}
            <p className="min-w-0 flex-1 truncate">
              {standard && <span className="block text-sm text-muted">Candidate</span>}
              <strong title={session.name}>{session.name}</strong>
            </p>
            <button className="min-h-11 underline lg:hidden" onClick={() => setPanel(false)}>Close</button>
          </div>
          <ul className={`grid grid-cols-2 gap-x-3 gap-y-2 border-b p-4 text-sm ${standard ? "border-line" : "border-[#bcbcbc] bg-white"}`}>
            {legend.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <Marker status={status} plum={!standard} className="size-7 text-sm">{counts[status]}</Marker>
                {labels[status]}
              </li>
            ))}
          </ul>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <h2 className={look.sectionName}>{whole ? "All questions" : paper.paper[section].name}</h2>
            <div className={look.grid}>
              {!standard && <p className="mb-2 text-sm font-bold">Choose a Question</p>}
              <ol className="grid grid-cols-5 gap-2.5">
                {flat.map((f, i) => {
                  if (!whole && f.section !== section) return null;
                  const status = statusOf(session, f.id);
                  return (
                    <li key={f.id}>
                      <button
                        onClick={() => onPick(i)}
                        aria-label={`Question ${i + 1}, ${labels[status]}`}
                        aria-current={i === current ? "true" : undefined}
                        className={`flex size-11 items-center justify-center rounded-md ${i === current ? "ring-2 ring-ink" : ""} ${
                          faded?.(i) ? "opacity-30" : ""
                        }`}
                      >
                        <Marker status={status} plum={!standard} className="size-9">{i + 1}</Marker>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          {asideFooter && <div className={`border-t p-4 ${standard ? "border-line" : "border-[#bcbcbc]"}`}>{asideFooter}</div>}
        </aside>
      </div>
    </div>
  );
}
