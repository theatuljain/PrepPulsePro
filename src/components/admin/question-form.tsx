"use client";

import Image from "next/image";
import { saveQuestion } from "@/app/admin/paper-actions";
import type { BankQuestion, Picture } from "@/types";
import { Field, SetupForm } from "./setup-form";

function PictureField({ label, name, picture }: { label: string; name: string; picture?: Picture | null }) {
  return (
    <div className="rounded-xl bg-mist p-3">
      <label className="block text-sm font-semibold">
        {picture ? `Replace the ${label}` : `Add ${label} (optional)`}
        <input type="file" name={name} accept="image/png,image/jpeg,image/webp,image/gif" className="field bg-white py-2 font-normal" />
      </label>
      {picture && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Image src={`/images/q/${picture.id}`} width={picture.w} height={picture.h} unoptimized alt={`The ${label} now`} className="h-auto max-h-24 w-auto max-w-40 rounded-sm bg-white object-contain" />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" name={`remove_${name}`} className="size-5 accent-brand" /> Remove this picture
          </label>
        </div>
      )}
    </div>
  );
}

export function QuestionForm({ q, back }: { q: BankQuestion; back: string }) {
  return (
    <SetupForm action={saveQuestion} back={back} save="Save question">
      <input type="hidden" name="id" value={q.id} />
      <Field label="Question" name="text" lines={4} defaultValue={q.text} />
      <Field label="Question in Hindi (optional)" name="textHi" lines={4} defaultValue={q.hi?.text} />
      <div className="sm:col-span-2"><PictureField label="picture of the question" name="image" picture={q.image} /></div>

      <fieldset className="space-y-4 sm:col-span-2">
        <legend className="font-semibold">Options. Select the circle of the correct one.</legend>
        {["A", "B", "C", "D", "E"].map((letter, i) => (
          <div key={letter} className="grid items-start gap-3 rounded-xl border border-line p-3 has-[input[name=answer]:checked]:border-done has-[input[name=answer]:checked]:bg-[#f0f9f2] sm:grid-cols-[auto_1fr_1fr]">
            <label className="flex min-h-11 items-center gap-2 font-bold">
              <input type="radio" name="answer" value={i} defaultChecked={q.answer === i} aria-label={`Option ${letter} is correct`} className="size-5 accent-[#176b2d]" />
              {letter}
            </label>
            <input name={`option${i}`} aria-label={`Option ${letter}`} maxLength={1000} defaultValue={q.options[i]} placeholder={i === 4 ? "Only when there are five options" : ""} className="field mt-0!" />
            <input name={`optionHi${i}`} aria-label={`Option ${letter} in Hindi`} maxLength={1000} placeholder="Hindi, if different"
              defaultValue={q.hi && q.hi.options[i] !== q.options[i] ? q.hi.options[i] : ""} className="field mt-0!" />
            <div className="sm:col-span-2 sm:col-start-2"><PictureField label={`picture of option ${letter}`} name={`optionImage${i}`} picture={q.optionImages?.[i]} /></div>
          </div>
        ))}
      </fieldset>

      <Field label="Solution" name="explanation" lines={4} defaultValue={q.explanation} />
      <Field label="Solution in Hindi (optional)" name="explanationHi" lines={4} defaultValue={q.explanationHi} />
      <div className="sm:col-span-2"><PictureField label="picture of the solution" name="solutionImage" picture={q.solutionImage} /></div>
    </SetupForm>
  );
}
