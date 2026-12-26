"use client";

import { ChevronLeft, ChevronRight, Maximize, UserRound } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { formatClock } from "@/lib/time";
import { PausedScreen } from "./paused-screen";
import { QuestionTools } from "./question-tools";
import { statusOf } from "./session";
import { SscMark, sscSymbols } from "./ssc-mark";
import { SubmitDialog, SummaryTable } from "./submit-dialog";
import { tally, useExam, type ExamProps } from "./use-exam";

const zooms = ["text-sm", "text-base", "text-lg", "text-xl", "text-2xl"];
const blue = "min-h-10 rounded-sm bg-[#2a62b8] px-3.5 text-sm font-semibold text-white hover:bg-[#1c4688] sm:min-h-9";
const letter = (i: number) => String.fromCharCode(65 + i);

type Info = "Symbols" | "Instructions" | "Overall test summary";
const infos: [Info, string][] = [
  ["Symbols", "text-[#1c5c9c]"],
  ["Instructions", "text-[#b3361c]"],
  ["Overall test summary", "text-[#8a1c1c]"],
];

/** Test screen laid out like the SSC computer based exam. */
export function SscRunner(props: ExamProps) {
  const { session } = props;
  const exam = useExam(props);
  const {
    paper, flat, q, section, last, left, low, timeUp, draft, setDraft, unsaved, counts,
    panel, setPanel, top, confirmBox, move, saveNext, markNext, clear, firstOf, paused, pause,
  } = exam;
  const [zoom, setZoom] = useState(1);
  const [wide, setWide] = useState(false);
  const [info, setInfo] = useState<Info>("Symbols");
  const infoBox = useRef<HTMLDialogElement>(null);

  if (paused) return <PausedScreen exam={exam} session={session} />;

  const part = tally(session, paper.paper[section].questions.map((x) => x.id));
  const partAnswered = part.answered + part["answered-marked"];
  const analysis: [string, number][] = [
    ["Answered", partAnswered],
    ["Not answered", paper.paper[section].questions.length - partAnswered],
    ["Marked for review", part.marked + part["answered-marked"]],
  ];

  return (
    <div className="flex h-dvh flex-col bg-white font-[Arial,Helvetica,var(--font-hindi),sans-serif] text-[#1b1b1b]">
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
          <h1 className="truncate font-[inherit]! font-bold">{paper.title}</h1>
          <p className="truncate text-sm">{paper.subtitle}</p>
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
          {pause && <button className={blue} disabled={timeUp} onClick={pause}>Pause</button>}
          <p role="timer" className="text-center text-sm">
            Time left
            <span
              className={`block px-1.5 text-lg leading-snug font-bold tabular-nums ${
                low ? "bg-[#c4161c] text-white" : "bg-[#fff36b] text-[#b3121a]"
              }`}
            >
              {formatClock(left)}
            </span>
          </p>
          <div className="hidden w-24 text-center sm:block">
            <UserRound aria-hidden className="mx-auto size-9 bg-[#d5d5d5] p-1 text-[#7a7a7a]" />
            <p className="truncate text-xs" title={session.name}>{session.name}</p>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-4 px-3 pt-1 sm:px-4">
            <div className="flex flex-wrap gap-x-4">
              {infos.map(([name, tone]) => (
                <button
                  key={name}
                  className={`min-h-9 text-sm font-bold underline ${tone}`}
                  onClick={() => {
                    setInfo(name);
                    infoBox.current?.showModal();
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <p className="text-sm font-bold">
              Total questions answered:{" "}
              <span className="bg-[#fff36b] px-1.5 text-[#b3121a] tabular-nums">
                {counts.answered + counts["answered-marked"]}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-[#cfcfcf] px-3 pt-1 pb-2 sm:px-4">
            <nav aria-label="Parts of the paper" className="flex gap-1.5">
              {paper.paper.map((s, i) => (
                <button
                  key={s.key}
                  aria-label={`Part ${letter(i)}, ${s.name}`}
                  title={s.name}
                  aria-current={i === section ? "true" : undefined}
                  onClick={() => move(firstOf(i))}
                  className={`min-h-10 rounded-sm px-2.5 text-sm font-bold text-white sm:min-h-9 ${
                    i === section ? "bg-[#107a10]" : "bg-[#2a62b8] hover:bg-[#1c4688]"
                  }`}
                >
                  PART-{letter(i)}
                </button>
              ))}
            </nav>
            <div className="flex flex-wrap gap-2 lg:mx-auto">
              <button className={blue} onClick={markNext}>Mark for Review</button>
              <button className={blue} onClick={saveNext}>{last ? "Save" : "Save & Next"}</button>
              <button className={blue} onClick={() => confirmBox.current?.showModal()}>Submit Test</button>
              <button className={`${blue} lg:hidden`} onClick={() => setPanel(true)}>All questions</button>
            </div>
          </div>

          <div ref={top} className="flex-1 overflow-y-auto px-3 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div>
                <h2 className="font-[inherit]! font-bold">Question No. {session.current + 1}</h2>
                <p className="text-sm">{paper.paper[section].name}</p>
              </div>
              <QuestionTools key={q.id} testRef={props.testRef} paper={paper} q={q} />
            </div>
            <fieldset key={q.id} disabled={timeUp} className={`mt-3 border border-[#d4d4d4] ${zooms[zoom]}`}>
              <legend className="sr-only">Question {session.current + 1}</legend>
              <p id="question" className="px-4 py-3.5 leading-relaxed whitespace-pre-line">{q.text}</p>
              <div role="radiogroup" aria-labelledby="question">
                {q.options.map((option, i) => (
                  // Only the circle selects an answer, so a stray click on the text does nothing.
                  <div key={option} className="flex border-t border-[#d4d4d4]">
                    <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#d4d4d4]">
                      <input
                        type="radio"
                        name={q.id}
                        aria-label={option}
                        checked={draft === i}
                        onChange={() => setDraft(i)}
                        className="size-6 cursor-pointer accent-[#2a62b8] lg:size-4.5"
                      />
                    </span>
                    <span className="px-4 py-3">{option}</span>
                  </div>
                ))}
              </div>
            </fieldset>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
              <button className="min-h-10 text-sm text-[#1c5c9c] underline" onClick={clear}>
                Clear answer
              </button>
              <p aria-live="polite" className="text-sm text-[#b3361c]">
                {unsaved ? `Not saved yet. Press ${last ? "Save" : "Save & Next"} to keep this answer.` : ""}
              </p>
            </div>
          </div>
        </main>

        {panel && (
          <button
            aria-label="Close question panel"
            className="fixed inset-0 z-10 bg-black/50 lg:hidden"
            onClick={() => setPanel(false)}
          />
        )}
        <button
          aria-label={wide ? "Show question panel" : "Hide question panel"}
          aria-expanded={!wide}
          onClick={() => setWide(!wide)}
          className="hidden w-6 shrink-0 items-center justify-center border-l border-[#cfcfcf] bg-[#eef4fb] text-[#2a62b8] hover:bg-[#d8e6f6] lg:flex"
        >
          {wide ? <ChevronLeft aria-hidden className="size-5" /> : <ChevronRight aria-hidden className="size-5" />}
        </button>
        <aside
          aria-label="Question panel"
          className={`${panel ? "flex" : "hidden"} fixed inset-y-0 right-0 z-20 w-76 max-w-[88vw] flex-col gap-5 overflow-y-auto border-l border-[#cfcfcf] bg-white p-4 lg:static ${wide ? "lg:hidden" : "lg:flex"}`}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[inherit]! font-bold">{paper.paper[section].name}</h2>
            <button className="min-h-10 underline lg:hidden" onClick={() => setPanel(false)}>Close</button>
          </div>
          <ol className="grid grid-cols-6 gap-1.5">
            {flat.map((f, i) => {
              if (f.section !== section) return null;
              const status = statusOf(session, f.q.id);
              return (
                <li key={f.q.id}>
                  <button
                    onClick={() => move(i)}
                    aria-label={`Question ${i + 1}, ${sscSymbols[status]}`}
                    aria-current={i === session.current ? "true" : undefined}
                    className={`flex min-h-9 w-full items-center justify-center rounded-sm ${
                      i === session.current ? "ring-2 ring-black ring-offset-1" : ""
                    }`}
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
              {analysis.map(([label, value]) => (
                <tr key={label}>
                  <th className="border border-[#555] px-2 py-1 text-left font-normal">{label}</th>
                  <td className="w-12 border border-[#555] text-center">
                    <span className="bg-[#fff36b] px-1.5 font-bold text-[#b3121a] tabular-nums">{value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </aside>
      </div>

      <dialog
        ref={infoBox}
        aria-labelledby="info-title"
        className="m-auto w-[min(42rem,94vw)] rounded-lg p-5 text-[#1b1b1b] sm:p-7"
      >
        <h2 id="info-title" className="font-[inherit]! text-xl font-bold">{info}</h2>
        {info === "Symbols" && <Symbols />}
        {info === "Instructions" && (
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Click the circle beside an option to choose it.</li>
            <li>Press Save & Next to keep the answer. An answer you do not save is not marked.</li>
            <li>Press Mark for Review to return to a question later. A chosen answer is saved too.</li>
            <li>
              A correct answer gives {paper.marks}.{" "}
              {paper.negative ? `A wrong answer takes away ${paper.negative}.` : "Wrong answers do not lose marks."}
            </li>
            <li>
              {pause ? "Press Pause to stop the clock. " : "The clock of a live exam cannot be paused. "}
              The test is submitted by itself when the time ends.
            </li>
            <li>Save question keeps a question in Saved questions. It does not save your answer.</li>
          </ul>
        )}
        {info === "Overall test summary" && <SummaryTable session={session} />}
        <form method="dialog" className="mt-6 text-right">
          <button className={blue}>Back to the test</button>
        </form>
      </dialog>
      <SubmitDialog exam={exam} session={session} />
    </div>
  );
}

function Symbols() {
  return (
    <ul className="mt-4 space-y-3">
      {(["unseen", "answered", "marked", "answered-marked"] as const).map((status) => (
        <li key={status} className="flex items-center gap-4">
          <span className="w-9"><SscMark status={status}>1</SscMark></span>
          {sscSymbols[status]}
        </li>
      ))}
    </ul>
  );
}
