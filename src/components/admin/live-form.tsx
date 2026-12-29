"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveLive } from "@/app/admin/actions";

export type LiveFormValues = {
  id: string;
  title: string;
  paper: string;
  set: string;
  minutes: string;
  startAt: string;
  endAt: string;
};

export function LiveForm({
  initial,
  papers,
}: {
  initial: LiveFormValues;
  papers: { value: string; label: string; minutes: number }[];
}) {
  const [state, submit, pending] = useActionState(saveLive, {});
  // Controlled, so nothing typed is lost when the server reports a problem.
  const [v, setV] = useState(initial);
  const set = (key: keyof LiveFormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setV({ ...v, [key]: e.target.value });

  return (
    <form action={submit} className="panel grid max-w-3xl gap-5 p-5 sm:grid-cols-2 sm:p-6">
      <input type="hidden" name="id" value={v.id} />
      <label className="block font-semibold sm:col-span-2">
        Name shown to students
        <input name="title" required maxLength={100} value={v.title} onChange={set("title")}
          placeholder="For example, SSC CGL Sunday live test" className="field font-normal" />
      </label>
      <label className="block font-semibold">
        Exam
        <select
          name="paper"
          value={v.paper}
          onChange={(e) =>
            setV({
              ...v,
              paper: e.target.value,
              minutes: String(papers.find((p) => p.value === e.target.value)?.minutes ?? v.minutes),
            })
          }
          className="field font-normal"
        >
          {papers.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </label>
      <label className="block font-semibold">
        Question paper
        <select name="set" value={v.set} onChange={set("set")} className="field font-normal">
          <option value="1">Paper A</option>
          <option value="2">Paper B</option>
          <option value="3">Paper C</option>
        </select>
      </label>
      <label className="block font-semibold">
        Opens at (Indian time)
        <input name="startAt" type="datetime-local" required value={v.startAt} onChange={set("startAt")} className="field font-normal" />
      </label>
      <label className="block font-semibold">
        Closes at (Indian time)
        <input name="endAt" type="datetime-local" required value={v.endAt} onChange={set("endAt")} className="field font-normal" />
      </label>
      <label className="block font-semibold">
        Time for each student, in minutes
        <input name="minutes" type="number" min={1} max={300} required value={v.minutes} onChange={set("minutes")} className="field font-normal" />
      </label>
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-4 font-semibold text-skip">{state.error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : v.id ? "Save changes" : "Schedule live exam"}
          </button>
          <Link href="/admin/live" className="btn btn-plain">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
