"use client";

import { Bookmark, Check, ChevronDown, Flag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { reportQuestion } from "@/app/actions";
import { reportReasons } from "@/lib/report-reasons";
import type { Lang, Paper, Question, ReportReason, TestRef } from "@/types";
import { changeStored, useStored } from "../stored";
import { inLanguage, LanguageSelect } from "./question-body";
import { placeOf } from "./session";

const button =
  "flex min-h-10 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold hover:border-ink";

/** Language, Save and Report for one question. Give it the question id as key. */
export function QuestionTools({ testRef, paper, q, lang, onLang }: {
  testRef: TestRef; paper: Paper; q: Question; lang?: Lang; onLang: (lang: Lang) => void;
}) {
  const place = placeOf(testRef, paper);
  const saved = useStored("ppp:saved-questions")?.some(
    (s) => s.id === q.id && s.exam === place.exam && s.stage === place.stage,
  );
  const reported = useStored("ppp:reported") ?? [];
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function toggleSaved() {
    const done = changeStored("ppp:saved-questions", (list) => {
      const rest = list.filter((s) => s.id !== q.id || s.exam !== place.exam || s.stage !== place.stage);
      if (saved) return rest;
      const { text, options, lang: shown } = inLanguage(q, lang);
      return [{ id: q.id, text, options, lang: shown, image: q.image, optionImages: q.optionImages, ...place, test: testRef, source: paper.title, savedAt: Date.now() }, ...rest];
    });
    setMessage(done ? "" : "This browser is blocking storage, so the question was not saved.");
  }

  async function report(reason: ReportReason) {
    setOpen(false);
    trigger.current?.focus();
    setMessage("Sending your report…");
    try {
      const res = await reportQuestion(testRef, q.id, reason);
      if (!res.ok) return setMessage(res.error);
      changeStored("ppp:reported", (list) => [...list, `${q.id}:${reason}`]);
      setMessage("Report sent. Thank you.");
    } catch {
      setMessage("The report was not sent. Check your internet connection and try again.");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 font-sans">
      <p role="status" className="text-sm">{message}</p>
      {paper.hindi && <LanguageSelect lang={lang} onLang={onLang} />}
      <button aria-pressed={!!saved} onClick={toggleSaved} className={button}>
        <Bookmark aria-hidden className={`size-4 ${saved ? "fill-gold text-gold-dark" : ""}`} />
        {saved ? "Question saved" : "Save question"}
      </button>
      <div ref={menu} className="relative">
        <button ref={trigger} aria-expanded={open} onClick={() => setOpen(!open)} className={button}>
          <Flag aria-hidden className="size-4" />
          Report
          <ChevronDown aria-hidden className="size-4" />
        </button>
        {open && (
          <ul
            aria-label="What is wrong?"
            className="absolute top-full right-0 z-10 mt-1 w-52 rounded-md border border-line bg-white py-1 shadow-[0_12px_28px_-10px_rgb(15_61_62/0.4)]"
          >
            {(Object.entries(reportReasons) as [ReportReason, string][]).map(([reason, label]) => {
              const sent = reported.includes(`${q.id}:${reason}`);
              return (
                <li key={reason}>
                  <button
                    disabled={sent}
                    onClick={() => void report(reason)}
                    className="flex min-h-11 w-full items-center justify-between gap-3 px-4 text-left enabled:hover:bg-mist disabled:text-muted"
                  >
                    {label}
                    {sent && (
                      <span className="flex items-center gap-1 text-sm">
                        <Check aria-hidden className="size-4" /> Sent
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
