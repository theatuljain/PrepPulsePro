"use client";

import { useState } from "react";
import type { TestRef } from "@/types";
import { QuestionTools } from "./question-tools";
import { ResultFrame, type Finished } from "./result-frame";

type Filter = "all" | "correct" | "wrong" | "blank";
const filters: [Filter, string][] = [
  ["all", "All"],
  ["correct", "Correct"],
  ["wrong", "Wrong"],
  ["blank", "Not answered"],
];

export function SolutionsView({ testRef }: { testRef: TestRef }) {
  return (
    <ResultFrame testRef={testRef} page="solutions">
      {(session) => <Solutions testRef={testRef} session={session} />}
    </ResultFrame>
  );
}

function Solutions({ testRef, session }: { testRef: TestRef; session: Finished }) {
  const [filter, setFilter] = useState<Filter>("all");
  const { paper, answers, result } = session;
  const solutions = result.solutions;

  if (!solutions) {
    return (
      <p className="mt-6 rounded-2xl border border-line bg-white p-6 text-lg">
        Solutions open after the live exam closes for everyone. Come back to this page then.
      </p>
    );
  }

  const questions = paper.paper
    .flatMap((s) => s.questions)
    .map((q, i) => {
      const given = answers[q.id];
      const state: Filter =
        given === undefined ? "blank" : given === solutions[q.id].answer ? "correct" : "wrong";
      return { q, number: i + 1, given, state };
    });

  return (
    <>
      <div role="group" aria-label="Filter solutions" className="mt-3 flex flex-wrap gap-2">
        {filters.map(([value, label]) => (
          <button
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`btn px-4 ${filter === value ? "bg-ink text-white" : "btn-plain"}`}
          >
            {label} (
            {value === "all" ? questions.length : questions.filter((x) => x.state === value).length})
          </button>
        ))}
      </div>
      <ol className="mt-4 divide-y divide-line">
        {questions
          .filter((x) => filter === "all" || x.state === filter)
          .map(({ q, number, given }) => (
            <li key={q.id} className="py-6">
              <p className="text-lg leading-relaxed whitespace-pre-line">
                <strong>{number}.</strong> {q.text}
              </p>
              <ul className="mt-3 space-y-1.5">
                {q.options.map((option, i) => {
                  const right = i === solutions[q.id].answer;
                  const chosen = i === given;
                  return (
                    <li
                      key={option}
                      className={`flex flex-wrap justify-between gap-x-4 rounded-md px-3 py-2 ${
                        right ? "bg-[#e6f5ea]" : chosen ? "bg-[#fdebe8]" : ""
                      }`}
                    >
                      <span>{option}</span>
                      {(right || chosen) && (
                        <strong className={right ? "text-[#176b2d]" : "text-[#a92c19]"}>
                          {right ? (chosen ? "Your answer, correct" : "Correct answer") : "Your answer, wrong"}
                        </strong>
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 mb-3 text-muted">{solutions[q.id].explanation}</p>
              <QuestionTools testRef={testRef} paper={paper} q={q} />
            </li>
          ))}
      </ol>
      {filter !== "all" && !questions.some((x) => x.state === filter) && (
        <p className="mt-2">No questions here.</p>
      )}
    </>
  );
}
