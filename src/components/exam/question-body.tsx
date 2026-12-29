"use client";

import Image from "next/image";
import { useRef } from "react";
import type { Lang, Picture, Question } from "@/types";

/** The question in the chosen language. English is used when it has no Hindi. */
export function inLanguage({ text, options, hi }: Pick<Question, "text" | "options" | "hi">, lang: Lang = "en") {
  return lang === "hi" && hi ? { ...hi, lang: "hi" as const } : { text, options, lang: undefined };
}

export const optionName = (option: string, i: number) => option || `Option ${String.fromCharCode(65 + i)}`;

/** A picture that opens larger when it is pressed. */
export function PictureView({ picture, alt, small }: { picture: Picture; alt: string; small?: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  // The space is kept before the picture arrives, so the options do not jump.
  const width = Math.round(Math.min(picture.w, (picture.w * (small ? 144 : 320)) / picture.h));
  const image = { src: `/images/q/${picture.id}`, width: picture.w, height: picture.h, unoptimized: true };
  return (
    <>
      <button
        type="button"
        aria-label={`${alt}. Open it larger`}
        onClick={() => box.current?.showModal()}
        className="block w-fit max-w-full cursor-zoom-in rounded-sm bg-white"
      >
        <Image {...image} alt="" loading="eager" style={{ width }} className="h-auto max-w-full" />
      </button>
      <dialog ref={box} aria-label={alt} onClick={() => box.current?.close()} className="m-auto max-h-[94dvh] max-w-[96vw] overflow-auto rounded-lg bg-white p-4 text-ink">
        <Image {...image} alt={alt} className="mx-auto h-auto max-h-[78dvh] w-[min(56rem,88vw)] object-contain" />
        <form method="dialog" className="mt-3 text-right">
          <button className="btn btn-primary">Close picture</button>
        </form>
      </dialog>
    </>
  );
}

/** Text and picture of a question. */
export function QuestionText({ q, lang }: { q: Pick<Question, "text" | "options" | "hi" | "image">; lang?: Lang }) {
  const shown = inLanguage(q, lang);
  return (
    <>
      {shown.text && <span lang={shown.lang} className="block whitespace-pre-line">{shown.text}</span>}
      {q.image && <span className="mt-3 block"><PictureView picture={q.image} alt="Picture of the question" /></span>}
    </>
  );
}

/** Text and picture of one option. */
export function OptionText({ q, i, lang }: { q: Pick<Question, "text" | "options" | "hi" | "optionImages">; i: number; lang?: Lang }) {
  const shown = inLanguage(q, lang);
  const picture = q.optionImages?.[i];
  return (
    <span lang={shown.lang} className="block min-w-0">
      {shown.options[i]}
      {picture && <span className={shown.options[i] ? "mt-2 block" : "block"}><PictureView small picture={picture} alt={`Picture of option ${String.fromCharCode(65 + i)}`} /></span>}
    </span>
  );
}

/** Changes the language of the questions. Answers and time stay as they are. */
export function LanguageSelect({ lang = "en", onLang }: { lang?: Lang; onLang: (lang: Lang) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      View in
      <select value={lang} onChange={(e) => onLang(e.target.value as Lang)} className="min-h-10 rounded-md border border-line bg-white px-2 font-semibold hover:border-ink">
        <option value="en">English</option>
        <option value="hi" lang="hi">हिन्दी</option>
      </select>
    </label>
  );
}
