"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";
import { PasswordField } from "./password-field";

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
        <PasswordField label="Current password" name="current" required autoComplete="current-password" />
      )}
      <PasswordField
        label={mode === "change" ? "New password" : "Password"}
        name="password"
        required={mode !== "change"}
        minLength={mode === "login" ? undefined : 8}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        hint={
          { login: undefined, setup: "At least 8 characters", change: "At least 8 characters. Leave empty to keep your current password." }[mode]
        }
      />
      {mode !== "login" && (
        <PasswordField label="Repeat password" name="repeat" required={mode === "setup"} autoComplete="new-password" />
      )}
      {state.error && <p role="alert" className="font-semibold text-skip">{state.error}</p>}
      {state.done && <p role="status" className="font-semibold text-done">{state.done}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {pending ? "Please wait…" : label}
      </button>
    </form>
  );
}
