"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { markText } from "@/lib/exams";
import type { Lang, Question, Result, Solution, TestRef } from "@/types";
import { ExamFrame, looks } from "./exam-frame";
import { inLanguage, OptionText, PictureView, QuestionText } from "./question-body";
import { QuestionTools } from "./question-tools";
import { ResultGate, allTests, type Finished } from "./result-frame";
import { num, pathFor } from "./session";
import { blue, screen, SscHeader, SscPanel, SscPartTabs, SscSymbols, zooms } from "./ssc-parts";
import { tally } from "./use-exam";

type Outcome = "correct" | "wrong" | "blank";
type Filter = "all" | Outcome;
const filters: [Filter, string, string][] = [
  ["all", "All", "text-[#1c5c9c]"],
  ["correct", "Correct", "text-[#0e6b0e]"],
  ["wrong", "Wrong", "text-[#b3361c]"],
  ["blank", "Not answered", "text-[#444]"],
];

export function SolutionsView({ testRef }: { testRef: TestRef }) {
  return (
    <ResultGate testRef={testRef} page="solutions">
      {(session) =>
        session.result.solutions ? (
          <Solutions testRef={testRef} session={session} solutions={session.result.solutions} />
        ) : (
          <main className="mx-auto w-full max-w-3xl px-4 py-12">
            <h1 className="text-3xl font-bold">Solutions are not open yet</h1>
            <p className="mt-2 text-lg text-muted">
              Solutions open after the live exam closes for everyone. Come back to this page then.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={pathFor("analysis", testRef)} className="btn btn-primary">See analysis</Link>
              <Link href={allTests(testRef, session).href} className="btn btn-plain">{allTests(testRef).label}</Link>
            </div>
          </main>
        )
      }
    </ResultGate>
  );
}

/** The finished test in the exam screen, with the answers shown and nothing left to change. */
function Solutions({
  testRef,
  session,
  solutions: opened,
}: {
  testRef: TestRef;
  session: Finished;
  solutions: NonNullable<Result["solutions"]>;
}) {
  const { paper, answers, result } = session;
  // The admin can remove a question while a student is taking the test.
  const solutionOf = (id: string): Solution => opened[id] ?? { answer: -1, explanation: "This question was removed from the paper, so it is not marked." };
  const [lang, setLang] = useState(session.lang);
  const [current, setCurrent] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [zoom, setZoom] = useState(1);
  const [panel, setPanel] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const flat = paper.paper.flatMap((s, section) =>
    s.questions.map((q) => {
      const given = answers[q.id];
      const outcome: Outcome =
        given === undefined || !opened[q.id] ? "blank" : given === opened[q.id].answer ? "correct" : "wrong";
      return { q, section, given, outcome };
    }),
  );
  const { q, section, given, outcome } = flat[current];
  const inFilter = (i: number, f = filter) => f === "all" || flat[i].outcome === f;
  const count = (f: Filter) => flat.filter((_, i) => inFilter(i, f)).length;
  const previous = flat.findLastIndex((_, i) => i < current && inFilter(i));
  const next = flat.findIndex((_, i) => i > current && inFilter(i));

  function open(index: number) {
    if (!inFilter(index)) setFilter("all");
    setCurrent(index);
    setPanel(false);
    top.current?.scrollTo(0, 0);
  }

  function choose(value: Filter) {
    setFilter(value);
    if (!inFilter(current, value)) setCurrent(flat.findIndex((_, i) => inFilter(i, value)));
    top.current?.scrollTo(0, 0);
  }

  const part = result.sections[section];
  const marks = tally(session, paper.paper[section].questions.map((x) => x.id));
  const all = allTests(testRef, session);
  const verdict = {
    correct: { text: `Correct, +${markText(paper.marks)} marks`, tone: "bg-[#e3f4e3] text-[#0e6b0e]" },
    wrong: {
      text: paper.negative ? `Wrong, −${markText(paper.negative)} marks` : "Wrong, no marks lost",
      tone: "bg-[#fde9e5] text-[#a92c19]",
    },
    blank: { text: "Not answered, 0 marks", tone: "bg-[#ececec] text-[#333]" },
  }[outcome];

  const scoreText = `${num(result.score)} / ${num(result.max)}`;
  const openSection = (i: number) => open(flat.findIndex((f) => f.section === i));
  const badge = <span className={`inline-block px-2 py-0.5 text-sm font-bold ${verdict.tone}`}>{verdict.text}</span>;
  const filterRow = (
    <div role="group" aria-label="Filter solutions" className="flex flex-wrap items-center gap-x-4 px-3 pt-1 sm:px-4">
      {filters.map(([value, label, tone]) => (
        <button
          key={value}
          aria-pressed={filter === value}
          disabled={!count(value)}
          onClick={() => choose(value)}
          className={`min-h-9 px-1 text-sm font-bold underline disabled:no-underline disabled:opacity-60 ${tone} ${
            filter === value ? "bg-[#fff36b]" : ""
          }`}
        >
          {label} ({count(value)})
        </button>
      ))}
    </div>
  );
  const reattempt = testRef.kind === "practice" ? [{ label: "Reattempt", href: `/test/${testRef.id}` }] : [];
  const review = <Review q={q} solution={solutionOf(q.id)} given={given} lang={lang} />;

  if (paper.screen !== "ssc") {
    const look = looks[paper.screen];
    return (
      <ExamFrame
        skin={paper.screen}
        title={`Solutions: ${paper.title}`}
        session={session}
        paper={paper}
        current={current}
        section={section}
        actions={[...reattempt, all].map((a) => ({ ...a, wideOnly: true }))}
        clock={{ label: "Your score", value: scoreText }}
        onSection={openSection}
        onPick={open}
        faded={(i) => !inFilter(i)}
        panel={panel}
        setPanel={setPanel}
        scroll={top}
        top={filterRow}
        info={badge}
        footer={
          <div className="flex flex-wrap gap-2">
            <button className={look.plain} disabled={previous < 0} onClick={() => open(previous)}>Previous</button>
            <Link href={all.href} className={`${look.plain} content-center lg:hidden`}>{all.label}</Link>
            <Link href={pathFor("analysis", testRef)} className={`${look.plain} content-center`}>See analysis</Link>
            <button className={`${look.main} ml-auto disabled:opacity-50`} disabled={next < 0} onClick={() => open(next)}>Next</button>
          </div>
        }
      >
        <QuestionTools key={q.id} testRef={testRef} paper={paper} q={q} lang={lang} onLang={setLang} />
        <div className="mt-3 max-w-4xl">{review}</div>
      </ExamFrame>
    );
  }

  return (
    <div className={screen}>
      <SscHeader title={`Solutions: ${paper.title}`} subtitle={paper.subtitle} name={session.name} zoom={zoom} setZoom={setZoom}>
        <p className="text-center text-sm">
          Your score
          <span className="block bg-[#fff36b] px-1.5 text-lg leading-snug font-bold text-[#b3121a] tabular-nums">
            {scoreText}
          </span>
        </p>
      </SscHeader>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          {filterRow}

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-[#cfcfcf] px-3 pt-1 pb-2 sm:px-4">
            <SscPartTabs paper={paper} section={section} onPick={openSection} />
            <div className="flex flex-wrap gap-2 lg:mx-auto">
              <button className={blue} disabled={previous < 0} onClick={() => open(previous)}>Previous</button>
              <button className={blue} disabled={next < 0} onClick={() => open(next)}>Next</button>
              <Link className={blue} href={pathFor("analysis", testRef)}>See analysis</Link>
              {testRef.kind === "practice" && <Link className={blue} href={`/test/${testRef.id}`}>Reattempt</Link>}
              <Link className={blue} href={all.href}>{all.label}</Link>
              <button className={`${blue} lg:hidden`} onClick={() => setPanel(true)}>All questions</button>
            </div>
          </div>

          <div ref={top} className="flex-1 overflow-y-auto px-3 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div>
                <h2 className="font-[inherit]! font-bold">
                  Question No. {current + 1}
                  <span className="ml-3">{badge}</span>
                </h2>
                <p className="text-sm">{paper.paper[section].name}</p>
              </div>
              <QuestionTools key={q.id} testRef={testRef} paper={paper} q={q} lang={lang} onLang={setLang} />
            </div>
            <div className={`mt-3 ${zooms[zoom]}`}>
              {review}
            </div>
          </div>
        </main>

        <SscPanel
          session={session}
          section={section}
          current={current}
          onPick={open}
          open={panel}
          onClose={() => setPanel(false)}
          faded={(i) => !inFilter(i)}
          rows={[
            ["Correct", part.correct],
            ["Wrong", part.wrong],
            ["Not answered", part.total - part.correct - part.wrong],
            ["Marked for review", marks.marked + marks["answered-marked"]],
          ]}
        >
          <SscSymbols className="text-sm" />
        </SscPanel>
      </div>
    </div>
  );
}

/** A question with the right answer, the student's answer and the explanation. */
function Review({ q, solution, given, lang }: { q: Question; solution: Solution; given: number | undefined; lang?: Lang }) {
  const { answer, explanation, explanationHi, solutionImage } = solution;
  const inHindi = lang === "hi" && !!explanationHi;
  return (
    <>
      <div className="border border-[#d4d4d4]">
        <div className="px-4 py-3.5 leading-relaxed"><QuestionText q={q} lang={lang} /></div>
        <ul>
          {inLanguage(q, lang).options.map((_, i) => {
            const right = i === answer;
            const chosen = i === given;
            return (
              <li
                key={i}
                className={`flex border-t border-[#d4d4d4] ${right ? "bg-[#e3f4e3]" : chosen ? "bg-[#fde9e5]" : ""}`}
              >
                <span aria-hidden className="flex w-12 shrink-0 items-center justify-center border-r border-[#d4d4d4]">
                  <span className={`flex size-4.5 items-center justify-center rounded-full border bg-white ${chosen ? "border-[#2a62b8]" : "border-[#767676]"}`}>
                    {chosen && <span className="size-2.5 rounded-full bg-[#2a62b8]" />}
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 px-4 py-3">
                  <OptionText q={q} i={i} lang={lang} />
                  {(right || chosen) && (
                    <strong className={`text-sm ${right ? "text-[#0e6b0e]" : "text-[#a92c19]"}`}>
                      {right ? (chosen ? "Your answer, correct" : "Correct answer") : "Your answer, wrong"}
                    </strong>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <section className="mt-4 border border-[#d4d4d4]">
        <h3 className="border-b border-[#d4d4d4] bg-[#eef4fb] px-4 py-2 font-[inherit]! font-bold">Solution</h3>
        <div className="space-y-3 px-4 py-3.5 leading-relaxed">
          <p lang={inHindi ? "hi" : undefined} className="whitespace-pre-line">
            {(inHindi ? explanationHi : explanation) || (solutionImage ? "" : "No written solution for this question.")}
          </p>
          {solutionImage && <PictureView picture={solutionImage} alt="Picture of the solution" />}
        </div>
      </section>
    </>
  );
}
