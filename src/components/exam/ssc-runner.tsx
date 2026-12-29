"use client";

import { useRef, useState } from "react";
import { formatClock } from "@/lib/time";
import { PausedScreen } from "./paused-screen";
import { inLanguage, optionName, OptionText, QuestionText } from "./question-body";
import { QuestionTools } from "./question-tools";
import { blue, screen, SscHeader, SscPanel, SscPartTabs, SscSymbols, zooms } from "./ssc-parts";
import { SubmitDialog, SummaryTable } from "./submit-dialog";
import { tally, useExam, type ExamProps } from "./use-exam";

type Info = "Symbols" | "Instructions" | "Overall test summary";
const infos: [Info, string][] = [
  ["Symbols", "text-[#1c5c9c]"],
  ["Instructions", "text-[#b3361c]"],
  ["Overall test summary", "text-[#8a1c1c]"],
];

/** Test screen laid out like the SSC computer based exam. */
export function SscRunner(props: ExamProps) {
  const { session } = props;
  const { lang } = session;
  const exam = useExam(props);
  const {
    paper, q, section, last, left, low, timeUp, draft, setDraft, unsaved, counts,
    panel, setPanel, top, confirmBox, move, saveNext, markNext, clear, firstOf, paused, pause,
  } = exam;
  const [zoom, setZoom] = useState(1);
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
    <div className={screen}>
      <SscHeader title={paper.title} subtitle={paper.subtitle} name={session.name} zoom={zoom} setZoom={setZoom}>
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
      </SscHeader>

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
            <SscPartTabs paper={paper} section={section} onPick={(i) => move(firstOf(i))} />
            <div className="flex flex-wrap gap-2 lg:mx-auto">
              <button className={blue} disabled={session.current === 0} onClick={() => move(session.current - 1)}>
                Previous
              </button>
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
              <QuestionTools key={q.id} testRef={props.testRef} paper={paper} q={q} lang={lang} onLang={(next) => props.onChange({ ...session, lang: next })} />
            </div>
            <fieldset key={q.id} disabled={timeUp} className={`mt-3 border border-[#d4d4d4] ${zooms[zoom]}`}>
              <legend className="sr-only">Question {session.current + 1}</legend>
              <div id="question" className="px-4 py-3.5 leading-relaxed"><QuestionText q={q} lang={lang} /></div>
              <div role="radiogroup" aria-labelledby="question">
                {inLanguage(q, lang).options.map((option, i) => (
                  // Only the circle selects an answer, so a stray click on the text does nothing.
                  <div key={i} className="flex border-t border-[#d4d4d4]">
                    <span className="flex w-12 shrink-0 items-center justify-center border-r border-[#d4d4d4]">
                      <input
                        type="radio"
                        name={q.id}
                        aria-label={optionName(option, i)}
                        checked={draft === i}
                        onChange={() => setDraft(i)}
                        className="size-6 cursor-pointer accent-[#2a62b8] lg:size-4.5"
                      />
                    </span>
                    <span className="min-w-0 px-4 py-3"><OptionText q={q} i={i} lang={lang} /></span>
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

        <SscPanel
          session={session}
          section={section}
          current={session.current}
          onPick={(i) => move(i)}
          rows={analysis}
          open={panel}
          onClose={() => setPanel(false)}
        />
      </div>

      <dialog
        ref={infoBox}
        aria-labelledby="info-title"
        className="m-auto w-[min(42rem,94vw)] rounded-lg p-5 text-[#1b1b1b] sm:p-7"
      >
        <h2 id="info-title" className="font-[inherit]! text-xl font-bold">{info}</h2>
        {info === "Symbols" && <SscSymbols className="mt-4" />}
        {info === "Instructions" && (
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>Click the circle beside an option to choose it.</li>
            <li>Press Save & Next to keep the answer. An answer you do not save is not marked.</li>
            <li>Press Mark for Review to return to a question later. Its number turns yellow. A chosen answer is saved too.</li>
            <li>Press Previous to go back one question.</li>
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
