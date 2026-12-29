"use client";

import { ChevronUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { saveStage } from "@/app/admin/exam-actions";
import type { PatternRow, StageRow, SubjectRow } from "@/lib/exams";
import { Field, SetupForm } from "./setup-form";

/** Thirds are shown as a fraction, because 0.33 would not add up. */
const asText = (n: number) => (Number.isInteger(n * 1000) || Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-6 ? `${n}` : `${Math.round(n * 300) / 100}/3`);

type Pick = { id: number; key: string; name: string; extra: boolean };
type Part = PatternRow & { id: number };

const small = "grid size-11 shrink-0 place-items-center rounded-lg enabled:hover:bg-mist disabled:opacity-30";
const box = "field mt-0! font-normal";

export function StageForm({ exam, stage, subjects, counts }: {
  exam: string; stage?: StageRow; subjects: SubjectRow[]; counts: Record<string, number>;
}) {
  const [picks, setPicks] = useState<Pick[]>(
    () => stage?.subjects.map((s, id) => ({ id, key: s.key, name: s.name ?? "", extra: !!s.extra })) ?? [{ id: 0, key: "", name: "", extra: false }],
  );
  const [parts, setParts] = useState<Part[]>(
    () => stage?.pattern.map((p, id) => ({ ...p, id })) ?? [{ id: 0, part: "", questions: "", marks: "", time: "" }],
  );
  const next = (rows: { id: number }[]) => Math.max(-1, ...rows.map((r) => r.id)) + 1;
  const up = <T,>(rows: T[], i: number) => rows.toSpliced(i - 1, 2, rows[i], rows[i - 1]);
  const setPick = (id: number, patch: Partial<Pick>) => setPicks(picks.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const setPart = (id: number, patch: Partial<Part>) => setParts(parts.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <SetupForm action={saveStage} back={`/admin/exams/${exam}`} save={stage ? "Save changes" : "Add stage"}>
      <input type="hidden" name="exam" value={exam} />
      <input type="hidden" name="slug" value={stage?.slug ?? ""} />
      <input type="hidden" name="subjects" value={JSON.stringify(picks.map(({ key, name, extra }) => ({ key, name, extra })))} />
      <input type="hidden" name="pattern" value={JSON.stringify(parts.map(({ part, questions, marks, time, qualifying }) => ({ part, questions, marks, time, qualifying })))} />

      <Field label="Stage name" name="name" required maxLength={40} defaultValue={stage?.name} placeholder="Pre" />
      <Field label="Official name" name="official" required maxLength={60} defaultValue={stage?.official} placeholder="Tier 1" />
      <Field label="Short description" name="summary" wide maxLength={200} defaultValue={stage?.summary} />

      <h2 className="border-t border-line pt-5 text-xl font-bold sm:col-span-2">Test settings</h2>
      <Field label="Marks for a correct answer" name="marks" required inputMode="decimal" defaultValue={stage && asText(stage.marks)} placeholder="2" />
      <Field label="Marks taken away for a wrong answer" name="negative" defaultValue={stage && asText(stage.negative)} placeholder="0.5" hint="Write 0 for no negative marking. A fraction such as 1/3 also works." />
      <Field label="Time of our full test, in minutes" name="minutes" type="number" min={1} max={300} required defaultValue={stage?.minutes} />
      <Field label="Time for each subject, in minutes" name="sectionMinutes" type="number" min={1} max={300} defaultValue={stage?.sectionMinutes} hint="Only when each subject has its own clock, as in banking exams. Otherwise leave it empty." />

      <fieldset className="min-w-0 sm:col-span-2">
        <legend className="font-semibold">Subjects in the paper, in order</legend>
        <p className="text-sm text-muted">A subject appears on the website once it has questions in the question bank.</p>
        <ul className="mt-3 space-y-3">
          {picks.map((p, i) => (
            <li key={p.id} className="rounded-xl border border-line p-3">
              <div className="flex flex-wrap items-center gap-3">
                <select aria-label={`Subject ${i + 1}`} value={p.key} onChange={(e) => setPick(p.id, { key: e.target.value })} className={`${box} min-w-0 flex-1 basis-56`}>
                  <option value="" disabled>Choose a subject</option>
                  {subjects.map((s) => (
                    <option key={s.slug} value={s.slug} disabled={picks.some((x) => x.id !== p.id && x.key === s.slug)}>
                      {s.name} ({counts[s.slug] ?? 0} questions)
                    </option>
                  ))}
                </select>
                <input aria-label={`Name of subject ${i + 1} in this exam`} value={p.name} maxLength={80} onChange={(e) => setPick(p.id, { name: e.target.value })}
                  placeholder="Different name in this exam (optional)" className={`${box} min-w-0 flex-1 basis-56`} />
                <div className="flex">
                  <button type="button" className={small} disabled={i === 0} aria-label={`Move subject ${i + 1} up`} title="Move up" onClick={() => setPicks(up(picks, i))}><ChevronUp aria-hidden className="size-5" /></button>
                  <button type="button" className={small} disabled={picks.length === 1} aria-label={`Remove subject ${i + 1}`} title="Remove" onClick={() => setPicks(picks.filter((x) => x.id !== p.id))}><Trash2 aria-hidden className="size-5" /></button>
                </div>
              </div>
              <label className="mt-1 flex min-h-11 items-center gap-2.5">
                <input type="checkbox" checked={p.extra} onChange={(e) => setPick(p.id, { extra: e.target.checked })} className="size-5" />
                Only extra practice, not part of the paper
              </label>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-plain mt-3 gap-2" disabled={picks.length >= subjects.length} onClick={() => setPicks([...picks, { id: next(picks), key: "", name: "", extra: false }])}>
          <Plus aria-hidden className="size-5" /> Add subject
        </button>
      </fieldset>

      <h2 className="border-t border-line pt-5 text-xl font-bold sm:col-span-2">Exam pattern</h2>
      <Field label="Time of the real exam" name="duration" required maxLength={80} defaultValue={stage?.duration} placeholder="60 minutes" />
      <Field label="Note below the pattern (optional)" name="patternNote" maxLength={300} defaultValue={stage?.patternNote} />
      <fieldset className="min-w-0 sm:col-span-2">
        <legend className="font-semibold">Pattern of the real exam</legend>
        <p className="text-sm text-muted">Students read this on the Exam pattern tab. Leave the time empty when a row shares the time of the row above.</p>
        <ul className="mt-3 space-y-3">
          {parts.map((p, i) => (
            <li key={p.id} className="rounded-xl border border-line p-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr]">
                {([["part", "Subject"], ["questions", "Questions"], ["marks", "Marks"], ["time", "Time"]] as const).map(([key, label]) => (
                  <label key={key} className={`text-sm ${key === "part" ? "col-span-2 sm:col-span-1" : ""}`}>
                    {label}
                    <input value={p[key]} aria-label={`${label}, row ${i + 1}`} maxLength={key === "part" ? 100 : 20} onChange={(e) => setPart(p.id, { [key]: e.target.value })}
                      placeholder={{ part: "Reasoning", questions: "25", marks: "50", time: "60 min" }[key]} className={box} />
                  </label>
                ))}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                <label className="flex min-h-11 items-center gap-2.5">
                  <input type="checkbox" checked={!!p.qualifying} onChange={(e) => setPart(p.id, { qualifying: e.target.checked })} className="size-5" />
                  Qualifying only, not counted for merit
                </label>
                <div className="flex">
                  <button type="button" className={small} disabled={i === 0} aria-label={`Move row ${i + 1} up`} title="Move up" onClick={() => setParts(up(parts, i))}><ChevronUp aria-hidden className="size-5" /></button>
                  <button type="button" className={small} disabled={parts.length === 1} aria-label={`Remove row ${i + 1}`} title="Remove" onClick={() => setParts(parts.filter((x) => x.id !== p.id))}><Trash2 aria-hidden className="size-5" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-plain mt-3 gap-2" disabled={parts.length >= 30} onClick={() => setParts([...parts, { id: next(parts), part: "", questions: "", marks: "", time: "" }])}>
          <Plus aria-hidden className="size-5" /> Add row
        </button>
      </fieldset>
    </SetupForm>
  );
}
