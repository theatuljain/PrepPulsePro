"use client";

import { useEffect, useRef, useState } from "react";
import { markText } from "@/lib/exams";
import { formatClock } from "@/lib/time";
import type { Lang, Paper } from "@/types";
import { ExamFrame, looks, type Action, type Skin } from "./exam-frame";
import { PausedScreen } from "./paused-screen";
import { optionName, OptionText, QuestionText, inLanguage } from "./question-body";
import { QuestionTools } from "./question-tools";
import { SubmitDialog } from "./submit-dialog";
import { useExam, type ExamProps } from "./use-exam";

type Sheet = "Question Paper" | "Instructions";

/** The test screen of banking, railway and all other exams except SSC. */
export function Runner(props: ExamProps & { skin: Skin }) {
  const { session, skin } = props;
  const exam = useExam(props);
  const {
    paper, q, section, first, last, timed, clock, low, timeUp, draft, setDraft, unsaved,
    panel, setPanel, top, confirmBox, move, saveNext, markNext, clear, firstOf, paused, pause, endSection,
  } = exam;
  const [large, setLarge] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const sectionBox = useRef<HTMLDialogElement>(null);
  const look = looks[skin];
  const standard = skin === "standard";
  const { lang } = session;

  if (paused) return <PausedScreen exam={exam} session={session} />;

  const moreSections = timed && section < paper.paper.length - 1;
  const actions: Action[] = [
    {
      label: "Full screen",
      wideOnly: true,
      onClick: () => {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
      },
    },
    ...(pause ? [{ label: "Pause", onClick: pause, disabled: timeUp }] : []),
  ];
  if (!standard) {
    actions.unshift(
      { label: "Question Paper", wideOnly: true, onClick: () => setSheet("Question Paper") },
      { label: "Instructions", wideOnly: true, onClick: () => setSheet("Instructions") },
    );
  }

  const saveLabel = `${last ? "Save" : standard ? "Save and next" : "Save & Next"}`;
  const markLabel = standard
    ? last ? "Mark for review" : "Mark for review and next"
    : last ? "Mark for Review" : "Mark for Review & Next";
  const previous = (
    <button className={look.plain} disabled={first} onClick={() => move(session.current - 1)}>Previous</button>
  );

  return (
    <>
      <ExamFrame
        skin={skin}
        title={paper.title}
        session={session}
        paper={paper}
        current={session.current}
        section={section}
        actions={actions}
        clock={{ label: timed ? "Section time left" : "Time left", value: formatClock(clock), low, timer: true }}
        onSection={(i) => move(firstOf(i))}
        locked={timed ? (i) => i !== section : undefined}
        onPick={(i) => move(i)}
        panel={panel}
        setPanel={setPanel}
        scroll={top}
        info={
          <>
            <span>
              {standard ? "Marks" : "Marks for correct answer:"}{" "}
              <strong className="text-done">{standard && "+"}{markText(paper.marks)}</strong>
              {paper.negative > 0 && (
                <>
                  {!standard && <span className="ml-2">Negative marks:</span>}
                  <strong className={`text-skip ${standard ? "ml-2" : "ml-1"}`}>{standard && "−"}{markText(paper.negative)}</strong>
                </>
              )}
            </span>
            <button aria-pressed={large} onClick={() => setLarge(!large)} className="min-h-11 underline underline-offset-4">
              {large ? "Normal text" : "Larger text"}
            </button>
          </>
        }
        footer={
          standard ? (
            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
              {previous}
              <button className={look.plain} disabled={last} onClick={() => move(session.current + 1)}>Skip</button>
              <button className={look.plain} onClick={clear}>Clear</button>
              <button className={`${look.mark} order-last col-span-3 sm:order-none sm:ml-auto`} onClick={markNext}>{markLabel}</button>
              <button className={`${look.main} col-span-3`} onClick={saveNext}>{saveLabel}</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <button className={look.mark} onClick={markNext}>{markLabel}</button>
              <button className={look.plain} onClick={clear}>Clear Response</button>
              {previous}
              <button className={`${look.main} sm:ml-auto`} onClick={saveNext}>{saveLabel}</button>
            </div>
          )
        }
        asideFooter={
          <button
            className={look.submit}
            onClick={() => {
              setPanel(false);
              (moreSections ? sectionBox : confirmBox).current?.showModal();
            }}
          >
            {moreSections ? "Submit section" : standard ? "Submit test" : "Submit"}
          </button>
        }
      >
        <div className="mb-4"><QuestionTools key={q.id} testRef={props.testRef} paper={paper} q={q} lang={lang} onLang={(next) => props.onChange({ ...session, lang: next })} /></div>
        <fieldset key={q.id} disabled={timeUp} className={`max-w-3xl ${large ? "text-2xl" : standard ? "text-lg" : "text-base"}`}>
          <legend className="leading-relaxed"><QuestionText q={q} lang={lang} /></legend>
          <div className={standard ? "mt-5 space-y-2.5" : "mt-4 space-y-1"}>
            {inLanguage(q, lang).options.map((option, i) => (
              // Only the circle selects an answer, so a stray click on the text does nothing.
              <div
                key={i}
                className={
                  standard
                    ? "flex items-center gap-4 rounded-md border border-line px-4 py-3 has-checked:border-brand has-checked:bg-[#eaf3f1]"
                    : "flex items-center gap-3 py-2"
                }
              >
                <input
                  type="radio"
                  name={q.id}
                  aria-label={optionName(option, i)}
                  checked={draft === i}
                  onChange={() => setDraft(i)}
                  className={`size-6 shrink-0 cursor-pointer lg:size-5 ${standard ? "accent-brand" : "accent-[#0c7cd5]"}`}
                />
                <OptionText q={q} i={i} lang={lang} />
              </div>
            ))}
          </div>
        </fieldset>
        <p aria-live="polite" className="mt-4 min-h-6 text-pulse-dark">
          {unsaved ? `Not saved yet. Press ${saveLabel} to keep this answer.` : ""}
        </p>
      </ExamFrame>

      {sheet && <SheetDialog sheet={sheet} paper={paper} lang={lang} onClose={() => setSheet(null)} />}

      <dialog ref={sectionBox} aria-labelledby="section-title" className="m-auto w-[min(32rem,94vw)] rounded-lg p-5 text-ink sm:p-7">
        <h2 id="section-title" className="text-2xl font-bold">Submit {paper.paper[section].name}?</h2>
        <p className="mt-2 text-muted">
          You have {formatClock(clock)} left in this section. After submitting you cannot return to it, and the
          time left is not added to the next section.
        </p>
        {unsaved && <p className="mt-3 rounded-md bg-[#fff3e6] px-4 py-3">Your choice on question {session.current + 1} is not saved, so it will not be marked.</p>}
        <form method="dialog" className="mt-6 flex flex-wrap justify-end gap-3">
          <button className="btn btn-plain">Go back</button>
          <button className="btn btn-primary" onClick={endSection}>Submit section</button>
        </form>
      </dialog>
      <SubmitDialog exam={exam} session={session} />
    </>
  );
}

/** The whole paper or the rules, over the test. The clock keeps running. */
function SheetDialog({ sheet, paper, lang, onClose }: { sheet: Sheet; paper: Paper; lang?: Lang; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
  }, []);
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="sheet-title" className="m-auto max-h-[88dvh] w-[min(48rem,94vw)] overflow-y-auto rounded-lg p-5 text-ink sm:p-7">
      <h2 id="sheet-title" className="text-2xl font-bold">{sheet}</h2>
      {sheet === "Instructions" ? (
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>Click the circle beside an option, then press Save & Next. An answer you do not save is not marked.</li>
          <li>Press Mark for Review & Next to return to a question later. A chosen answer is saved too.</li>
          <li>Press Clear Response to remove your answer.</li>
          {!!paper.sectionMinutes && <li>Each section has {paper.sectionMinutes} minutes. The next section opens when that time ends or when you press Submit section. You cannot go back.</li>}
          <li>
            A correct answer gives {markText(paper.marks)}.{" "}
            {paper.negative ? `A wrong answer takes away ${markText(paper.negative)}.` : "Wrong answers do not lose marks."}
          </li>
        </ul>
      ) : (
        paper.paper.map((s, n) => (
          <section key={s.key} className="mt-5">
            <h3 className="font-bold">{s.name}</h3>
            <ol start={paper.paper.slice(0, n).reduce((t, x) => t + x.questions.length, 1)} className="mt-2 list-decimal space-y-3 pl-8">
              {s.questions.map((x) => <li key={x.id}><QuestionText q={x} lang={lang} /></li>)}
            </ol>
          </section>
        ))
      )}
      <form method="dialog" className="sticky bottom-0 mt-6 text-right">
        <button className="btn btn-primary">Back to the test</button>
      </form>
    </dialog>
  );
}
