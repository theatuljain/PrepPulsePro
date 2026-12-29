"use client";

import { useActionState } from "react";
import { saveProfile, type ProfileState } from "@/app/student-actions";
import type { Catalog } from "@/lib/exams";
import type { StudentInfo } from "@/types";
import { syncAccount } from "./account";

/** With `next` it is the first form after the login, and it opens that page when it is saved. */
export function ProfileForm({ student, categories, exams, next }: { student: StudentInfo; next?: string } & Pick<Catalog, "categories" | "exams">) {
  const [state, submit, pending] = useActionState(async (old: ProfileState, form: FormData): Promise<ProfileState & { form?: FormData }> => {
    const result = await saveProfile(old, form);
    if (result.error) return { ...result, form };
    if (next) {
      window.location.assign(next);
      return { done: "Your profile is saved. Opening your page…" };
    }
    await syncAccount();
    return { ...result, form };
  }, {} as ProfileState & { form?: FormData });
  const value = (name: "name" | "phone" | "target") => String(state.form?.get(name) ?? student[name] ?? "");
  const known = exams.some((e) => e.slug === student.target);
  return (
    <form action={submit} key={state.form ? "again" : "first"} className="mt-6 max-w-md space-y-5">
      <label className="block font-semibold">
        Full name
        <input name="name" required minLength={2} maxLength={60} autoComplete="name" defaultValue={value("name")} className="field font-normal" />
        <span className="mt-1 block text-sm font-normal text-muted">Shown to others in the ranking of a test.</span>
      </label>
      <label className="block font-semibold">
        Mobile number
        <input name="phone" type="tel" inputMode="tel" required maxLength={16} autoComplete="tel-national" placeholder="98765 43210" defaultValue={value("phone")} className="field font-normal" />
        <span className="mt-1 block text-sm font-normal text-muted">Other students never see it.</span>
      </label>
      <label className="block font-semibold">
        Exam you are preparing for
        <select name="target" required defaultValue={value("target")} className="field font-normal">
          <option value="" disabled>Choose an exam</option>
          {student.target && !known && <option value={student.target}>Your earlier exam</option>}
          {categories.map((c) => (
            <optgroup key={c.slug} label={c.name}>
              {exams.filter((e) => e.category === c.slug).map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      {state.error && <p role="alert" className="font-semibold text-skip">{state.error}</p>}
      {state.done && <p role="status" className="font-semibold text-done">{state.done}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : next ? "Save and continue" : "Save changes"}</button>
    </form>
  );
}
