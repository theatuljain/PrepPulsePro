"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

/** The frame of every add and edit form. Nothing typed is lost when the server reports a problem. */
export function SetupForm({ action, back, save, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  back: string;
  save: string;
  children: React.ReactNode;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        startTransition(() => submit(form));
      }}
      className="panel grid max-w-4xl gap-5 p-5 sm:grid-cols-2 sm:p-6"
    >
      {children}
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-4 font-semibold text-skip">{state.error}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : save}</button>
          <Link href={back} className="btn btn-plain">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

/** One labelled box. `lines` makes it a large box with one entry on each line. */
export function Field({ label, hint, wide, lines, ...input }: {
  label: string; hint?: string; wide?: boolean; lines?: number;
} & Pick<React.ComponentProps<"input">, "name" | "defaultValue" | "required" | "maxLength" | "placeholder" | "type" | "min" | "max" | "inputMode">) {
  const { type, min, max, inputMode, ...both } = input;
  return (
    <label className={`block font-semibold ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {lines
        ? <textarea {...both} rows={lines} className="field py-2.5 font-normal" />
        : <input {...both} type={type} min={min} max={max} inputMode={inputMode} className="field font-normal" />}
      {hint && <span className="mt-1 block text-sm font-normal text-muted">{hint}</span>}
    </label>
  );
}
