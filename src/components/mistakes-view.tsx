"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { checkMistake } from "@/app/student-actions";
import type { Lang, Question, Solution } from "@/types";
import { useCatalog } from "./catalog-context";
import { LanguageSelect, OptionText, PictureView, QuestionText } from "./exam/question-body";

type Item = { subject: string; source: string; question: Question };

export function MistakesView({ list, more }: { list: Item[]; more: number }) {
  const router = useRouter();
  const { subjects } = useCatalog();
  const [subject, setSubject] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [fixed, setFixed] = useState(0);

  if (list.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold">No mistakes to practise</h2>
        <p className="mt-1 text-muted">Questions you answer wrong in your next test appear here.</p>
        <Link href="/exams" className="btn btn-primary mt-5">Choose a test</Link>
      </div>
    );
  }

  const keys = [...new Set(list.map((m) => m.subject))];
  const shown = list.filter((m) => !subject || m.subject === subject);
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Subject" className="flex flex-wrap gap-2">
          {["", ...keys].map((key) => (
            <button
              key={key}
              aria-pressed={subject === key}
              onClick={() => setSubject(key)}
              className={`min-h-11 rounded-full border px-4 font-semibold transition-colors ${subject === key ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"}`}
            >
              {key ? subjects.find((s) => s.slug === key)?.name ?? "Other subject" : "All subjects"} ({key ? list.filter((m) => m.subject === key).length : list.length})
            </button>
          ))}
        </div>
        {list.some((m) => m.question.hi) && <LanguageSelect lang={lang} onLang={setLang} />}
      </div>
      <ul className="mt-5 grid items-start gap-4 xl:grid-cols-2">
        {shown.map((m) => <Card key={m.question.id} item={m} lang={lang} onFixed={() => setFixed((n) => n + 1)} />)}
      </ul>
      {(more > 0 || fixed > 0) && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {more > 0 && <p className="text-muted">{more} older questions follow after these.</p>}
          {fixed > 0 && (
            <button className="btn btn-plain" onClick={() => { setFixed(0); setSubject(""); router.refresh(); }}>
              Remove {fixed} corrected {fixed === 1 ? "question" : "questions"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Card({ item: { question: q, source }, lang, onFixed }: { item: Item; lang: Lang; onFixed: () => void }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [solution, setSolution] = useState<(Solution & { correct: boolean }) | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function check() {
    if (choice === null) return;
    setSending(true);
    setMessage("");
    try {
      const res = await checkMistake(q.id, choice);
      if (res.ok) {
        setSolution(res);
        if (res.correct) onFixed();
      } else setMessage(res.error);
    } catch {
      setMessage("Your answer could not be checked. Check your internet connection and try again.");
    }
    setSending(false);
  }

  return (
    <li className="rounded-2xl border border-line bg-white p-5">
      <fieldset disabled={!!solution}>
        <legend className="text-lg leading-relaxed"><QuestionText q={q} lang={lang} /></legend>
        <div className="mt-3 space-y-1.5">
          {q.options.map((_, i) => {
            const right = solution?.answer === i;
            const wrong = !!solution && !right && choice === i;
            return (
              <div key={i} className={`flex items-center gap-3 rounded-md px-3 ${right ? "bg-[#e6f5ea]" : wrong ? "bg-[#fdebe8]" : "bg-ivory"}`}>
                <label className="flex min-h-11 flex-1 items-center gap-3 py-2">
                  <input type="radio" name={q.id} checked={choice === i} onChange={() => setChoice(i)} className="size-5 shrink-0 accent-brand" />
                  <OptionText q={q} i={i} lang={lang} />
                </label>
                {right && <strong className="shrink-0 text-[#176b2d]">Correct answer</strong>}
                {wrong && <strong className="shrink-0 text-[#a92c19]">Your answer</strong>}
              </div>
            );
          })}
        </div>
      </fieldset>
      <div role="status">
        {solution && (
          <div className="mt-4 space-y-3">
            <p className="font-bold">{solution.correct ? "Correct. This question leaves your list." : "Not correct yet. It stays in your list."}</p>
            <p className="whitespace-pre-line text-muted">{(lang === "hi" && solution.explanationHi) || solution.explanation}</p>
            {solution.solutionImage && <PictureView picture={solution.solutionImage} alt="Picture of the solution" />}
          </div>
        )}
        {message && <p className="mt-3 font-semibold text-skip">{message}</p>}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">From {source}</p>
        {!solution ? (
          <button className="btn btn-primary px-4" disabled={choice === null || sending} onClick={() => void check()}>{sending ? "Checking…" : "Check answer"}</button>
        ) : !solution.correct && (
          <button className="btn btn-plain px-4" onClick={() => { setSolution(null); setChoice(null); }}>Try again</button>
        )}
      </div>
    </li>
  );
}
