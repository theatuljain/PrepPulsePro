"use client";

import { useState } from "react";
import { formatClock } from "@/lib/time";
import { Marker, statusLabel, type Status } from "./marker";
import { PausedScreen } from "./paused-screen";
import { QuestionTools } from "./question-tools";
import { statusOf } from "./session";
import { SubmitDialog } from "./submit-dialog";
import { tally, useExam, type ExamProps } from "./use-exam";

const legend: Status[] = ["answered", "skipped", "marked", "answered-marked", "unseen"];

/** The general test screen, for exams other than SSC. */
export function Runner(props: ExamProps) {
  const { session } = props;
  const exam = useExam(props);
  const {
    paper, flat, q, section, last, left, low, timeUp, draft, setDraft, unsaved, counts,
    panel, setPanel, top, confirmBox, move, saveNext, markNext, clear, firstOf, paused, pause,
  } = exam;
  const [large, setLarge] = useState(false);

  if (paused) return <PausedScreen exam={exam} session={session} />;

  return (
    <div className="flex h-dvh flex-col bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-2">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">{paper.title}</h1>
          <p className="truncate text-sm text-muted">{paper.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <button
            className="btn btn-plain hidden px-3 lg:inline-flex"
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen?.();
            }}
          >
            Full screen
          </button>
          {pause && <button className="btn btn-plain px-3" disabled={timeUp} onClick={pause}>Pause</button>}
          <p
            role="timer"
            className={`rounded-md px-3 py-1 text-center ${low ? "bg-skip text-white" : "bg-ink text-white"}`}
          >
            <span className="block text-xs">Time left</span>
            <span className="text-xl leading-tight font-bold tabular-nums">{formatClock(left)}</span>
          </p>
        </div>
      </header>

      <nav aria-label="Subjects" className="flex shrink-0 overflow-x-auto border-b border-line bg-mist">
        {paper.paper.map((s, i) => {
          const c = tally(session, s.questions.map((x) => x.id));
          return (
            <button
              key={s.key}
              aria-current={i === section ? "true" : undefined}
              onClick={() => move(firstOf(i))}
              className={`min-h-11 shrink-0 border-r border-line px-4 font-medium ${
                i === section ? "bg-brand text-white" : "hover:bg-white"
              }`}
            >
              {s.name}{" "}
              <span className="tabular-nums">
                ({c.answered + c["answered-marked"]}/{s.questions.length})
              </span>
            </button>
          );
        })}
      </nav>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line px-4 py-1.5 sm:px-6">
            <h2 className="text-lg font-bold">Question {session.current + 1}</h2>
            <div className="flex items-center gap-4 text-sm">
              <span>
                Marks <strong className="text-done">+{paper.marks}</strong>
                {paper.negative > 0 && <strong className="ml-2 text-skip">−{paper.negative}</strong>}
              </span>
              <button
                aria-pressed={large}
                onClick={() => setLarge(!large)}
                className="min-h-11 underline underline-offset-4"
              >
                {large ? "Normal text" : "Larger text"}
              </button>
              <button
                onClick={() => setPanel(true)}
                className="min-h-11 font-semibold text-brand underline underline-offset-4 lg:hidden"
              >
                All questions
              </button>
            </div>
          </div>

          <div ref={top} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            <div className="mb-4"><QuestionTools key={q.id} testRef={props.testRef} paper={paper} q={q} /></div>
            <fieldset key={q.id} disabled={timeUp} className={`max-w-3xl ${large ? "text-2xl" : "text-lg"}`}>
              <legend className="leading-relaxed whitespace-pre-line">{q.text}</legend>
              <div className="mt-5 space-y-2.5">
                {q.options.map((option, i) => (
                  // Only the circle selects an answer, so a stray click on the text does nothing.
                  <div
                    key={option}
                    className="flex items-center gap-4 rounded-md border border-line px-4 py-3 has-checked:border-brand has-checked:bg-[#eaf3f1]"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      aria-label={option}
                      checked={draft === i}
                      onChange={() => setDraft(i)}
                      className="size-6 shrink-0 cursor-pointer accent-brand lg:size-5"
                    />
                    <span>{option}</span>
                  </div>
                ))}
              </div>
            </fieldset>
            <p aria-live="polite" className="mt-4 min-h-6 text-pulse-dark">
              {unsaved ? `Not saved yet. Press ${last ? "Save" : "Save and next"} to keep this answer.` : ""}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-line bg-mist p-3 sm:flex sm:flex-wrap sm:px-6">
            <button className="btn btn-plain px-3" disabled={session.current === 0} onClick={() => move(session.current - 1)}>
              Previous
            </button>
            <button className="btn btn-plain px-3" disabled={last} onClick={() => move(session.current + 1)}>
              Skip
            </button>
            <button className="btn btn-plain px-3" onClick={clear}>
              Clear
            </button>
            <button
              className="btn order-last col-span-3 border-2 border-mark bg-white px-4 text-mark hover:bg-mark hover:text-white sm:order-none sm:ml-auto"
              onClick={markNext}
            >
              {last ? "Mark for review" : "Mark for review and next"}
            </button>
            <button className="btn col-span-3 bg-done px-6 text-white hover:bg-ink" onClick={saveNext}>
              {last ? "Save" : "Save and next"}
            </button>
          </div>
        </main>

        {panel && (
          <button
            aria-label="Close question panel"
            className="fixed inset-0 z-10 bg-ink/50 lg:hidden"
            onClick={() => setPanel(false)}
          />
        )}
        <aside
          aria-label="Question panel"
          className={`${panel ? "flex" : "hidden"} fixed inset-y-0 right-0 z-20 w-80 max-w-[88vw] flex-col border-l border-line bg-white lg:static lg:flex`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <p className="min-w-0 truncate">
              <span className="block text-sm text-muted">Candidate</span>
              <strong>{session.name}</strong>
            </p>
            <button className="min-h-11 underline lg:hidden" onClick={() => setPanel(false)}>
              Close
            </button>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line p-4 text-sm">
            {legend.map((status) => (
              <li key={status} className="flex items-center gap-2">
                <Marker status={status} className="size-7 text-sm">{counts[status]}</Marker>
                {statusLabel[status]}
              </li>
            ))}
          </ul>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <h2 className="font-bold">{paper.paper[section].name}</h2>
            <ol className="mt-3 grid grid-cols-5 gap-2.5">
              {flat.map((f, i) => {
                if (f.section !== section) return null;
                const status = statusOf(session, f.q.id);
                return (
                  <li key={f.q.id}>
                    <button
                      onClick={() => move(i)}
                      aria-label={`Question ${i + 1}, ${statusLabel[status]}`}
                      aria-current={i === session.current ? "true" : undefined}
                      className={`flex size-11 items-center justify-center rounded-md ${
                        i === session.current ? "ring-2 ring-ink" : ""
                      }`}
                    >
                      <Marker status={status} className="size-9">{i + 1}</Marker>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="border-t border-line p-4">
            <button
              className="btn btn-primary w-full"
              onClick={() => {
                setPanel(false);
                confirmBox.current?.showModal();
              }}
            >
              Submit test
            </button>
          </div>
        </aside>
      </div>

      <SubmitDialog exam={exam} session={session} />
    </div>
  );
}
