"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

export function CredentialsForm({
  action,
  mode,
  username,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  mode: "login" | "setup" | "change";
  username?: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const label = { login: "Log in", setup: "Create admin account", change: "Save changes" }[mode];
  return (
    <form action={submit} className="mt-6 max-w-sm space-y-4">
      <label className="block font-semibold">
        Admin ID
        <input name="username" required defaultValue={username} autoComplete="username" className="field font-normal" />
      </label>
      {mode === "change" && (
        <label className="block font-semibold">
          Current password
          <input name="current" type="password" required autoComplete="current-password" className="field font-normal" />
        </label>
      )}
      <label className="block font-semibold">
        {mode === "change" ? "New password" : "Password"}
        <input
          name="password"
          type="password"
          required
          minLength={mode === "login" ? undefined : 8}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className="field font-normal"
        />
        {mode !== "login" && <span className="text-sm font-normal text-muted">At least 8 characters</span>}
      </label>
      {mode !== "login" && (
        <label className="block font-semibold">
          Repeat password
          <input name="repeat" type="password" required autoComplete="new-password" className="field font-normal" />
        </label>
      )}
      {state.error && <p role="alert" className="font-semibold text-skip">{state.error}</p>}
      {state.done && <p role="status" className="font-semibold text-done">{state.done}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Please wait…" : label}
      </button>
    </form>
  );
}
