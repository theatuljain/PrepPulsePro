"use client";

import { ChevronLeft, ChevronRight, Maximize, UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { Paper } from "@/types";
import { statusOf, type Session } from "./session";
import { SscMark, sscSymbols } from "./ssc-mark";

// Pieces of the SSC screen shared by the test and its solutions, so both look the same.

export const zooms = ["text-sm", "text-base", "text-lg", "text-xl", "text-2xl"];
export const blue =
  "inline-flex min-h-10 items-center justify-center rounded-sm bg-[#2a62b8] px-3.5 text-sm font-semibold text-white not-disabled:hover:bg-[#1c4688] disabled:opacity-50 sm:min-h-9";
export const screen =
  "flex h-dvh flex-col bg-white font-[Arial,Helvetica,var(--font-hindi),sans-serif] text-[#1b1b1b]";
const letter = (i: number) => String.fromCharCode(65 + i);

export function SscHeader({
  title,
  subtitle,
  name,
  zoom,
  setZoom,
  children,
}: {
  title: string;
  subtitle: string;
  name: string;
  zoom: number;
  setZoom: (zoom: number) => void;
  children: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-[#cfcfcf] px-3 py-2 sm:px-4">
      <div className="flex shrink-0 items-center gap-4">
        <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro" width={900} height={311} className="hidden h-12 w-auto sm:block" />
        <div className="hidden gap-2 md:flex">
          <button className={blue} disabled={zoom === zooms.length - 1} onClick={() => setZoom(zoom + 1)}>
            Zoom (+)
          </button>
          <button className={blue} disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}>
            Zoom (−)
          </button>
        </div>
      </div>
      <div className="min-w-0 flex-1 sm:text-center">
        <h1 className="truncate font-[inherit]! font-bold">{title}</h1>
        <p className="truncate text-sm">{subtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          aria-label="Full screen"
          className="hidden size-9 items-center justify-center border border-[#2a62b8] text-[#2a62b8] lg:flex"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen?.();
          }}
        >
          <Maximize aria-hidden className="size-4" />
        </button>
        {children}
        <div className="hidden w-24 text-center sm:block">
          <UserRound aria-hidden className="mx-auto size-9 bg-[#d5d5d5] p-1 text-[#7a7a7a]" />
          <p className="truncate text-xs" title={name}>{name}</p>
        </div>
      </div>
    </header>
  );
}

export function SscPartTabs({ paper, section, onPick }: { paper: Paper; section: number; onPick: (section: number) => void }) {
  return (
    <nav aria-label="Parts of the paper" className="flex gap-1.5">
      {paper.paper.map((s, i) => (
        <button
          key={s.key}
          aria-label={`Part ${letter(i)}, ${s.name}`}
          title={s.name}
          aria-current={i === section ? "true" : undefined}
          onClick={() => onPick(i)}
          className={`min-h-10 rounded-sm px-2.5 text-sm font-bold text-white sm:min-h-9 ${
            i === section ? "bg-[#107a10]" : "bg-[#2a62b8] hover:bg-[#1c4688]"
          }`}
        >
          PART-{letter(i)}
        </button>
      ))}
    </nav>
  );
}

/** Answer sheet on the right, with the button that hides it. Opens as a drawer on small screens. */
export function SscPanel({
  session,
  section,
  current,
  onPick,
  rows,
  open,
  onClose,
  faded,
  children,
}: {
  session: Session;
  section: number;
  current: number;
  onPick: (index: number) => void;
  rows: [string, number][];
  open: boolean;
  onClose: () => void;
  /** Questions to show in a lighter colour. */
  faded?: (index: number) => boolean;
  children?: React.ReactNode;
}) {
  const [wide, setWide] = useState(false);
  const { paper } = session.paper;
  const before = paper.slice(0, section).reduce((n, s) => n + s.questions.length, 0);
  const label = wide ? "Show question panel" : "Hide question panel";
  const Arrow = wide ? ChevronLeft : ChevronRight;

  return (
    <>
      {open && (
        <button
          aria-label="Close question panel"
          className="fixed inset-0 z-10 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <div className="relative hidden w-8 shrink-0 border-l border-[#cfcfcf] bg-[#eef4fb] lg:block">
        <button
          aria-label={label}
          title={label}
          aria-expanded={!wide}
          onClick={() => setWide(!wide)}
          className="absolute inset-x-0 top-1/4 flex h-20 items-center justify-center bg-[#2a62b8] text-white shadow-md hover:bg-[#1c4688]"
        >
          <Arrow aria-hidden strokeWidth={3} className="size-6" />
        </button>
      </div>
      <aside
        aria-label="Question panel"
        className={`${open ? "flex" : "hidden"} fixed inset-y-0 right-0 z-20 w-76 max-w-[88vw] flex-col gap-5 overflow-y-auto border-l border-[#cfcfcf] bg-white p-4 lg:static ${wide ? "lg:hidden" : "lg:flex"}`}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-[inherit]! font-bold">{paper[section].name}</h2>
          <button className="min-h-10 underline lg:hidden" onClick={onClose}>Close</button>
        </div>
        <ol className="grid grid-cols-6 gap-1.5">
          {paper[section].questions.map((q, n) => {
            const i = before + n;
            const status = statusOf(session, q.id);
            return (
              <li key={q.id}>
                <button
                  onClick={() => onPick(i)}
                  aria-label={`Question ${i + 1}, ${sscSymbols[status]}`}
                  aria-current={i === current ? "true" : undefined}
                  className={`flex min-h-9 w-full items-center justify-center rounded-sm ${
                    i === current ? "ring-2 ring-black ring-offset-1" : ""
                  } ${faded?.(i) ? "opacity-30" : ""}`}
                >
                  <SscMark status={status}>{i + 1}</SscMark>
                </button>
              </li>
            );
          })}
        </ol>
        <table className="w-full border-collapse text-sm">
          <caption className="border border-b-0 border-[#555] bg-[#c9c9c9] py-1 font-bold">
            PART-{letter(section)} Analysis
          </caption>
          <tbody>
            {rows.map(([name, value]) => (
              <tr key={name}>
                <th className="border border-[#555] px-2 py-1 text-left font-normal">{name}</th>
                <td className="w-12 border border-[#555] text-center">
                  <span className="bg-[#fff36b] px-1.5 font-bold text-[#b3121a] tabular-nums">{value}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {children}
      </aside>
    </>
  );
}

export function SscSymbols({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-3 ${className}`}>
      {(["unseen", "answered", "marked", "answered-marked"] as const).map((status) => (
        <li key={status} className="flex items-center gap-4">
          <span className="w-9 shrink-0"><SscMark status={status}>1</SscMark></span>
          {sscSymbols[status]}
        </li>
      ))}
    </ul>
  );
}
