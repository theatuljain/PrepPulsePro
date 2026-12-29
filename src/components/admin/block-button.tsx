"use client";

import { useActionState } from "react";
import { setBlocked } from "@/app/admin/student-actions";

export function BlockButton({ id, name, blocked }: { id: string; name: string; blocked: boolean }) {
  const [state, change, pending] = useActionState(setBlocked, {});
  return (
    <form action={change} onSubmit={(e) => !blocked && !confirm(`Block “${name}”? The student is logged out on every device and cannot log in again until you unblock.`) && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="blocked" value={String(!blocked)} />
      {state.error && <p role="alert" className="mb-3 font-semibold text-skip">{state.error}</p>}
      <button disabled={pending} className={`btn ${blocked ? "btn-primary" : "border-2 border-skip bg-white text-skip hover:bg-skip hover:text-white"}`}>
        {pending ? "Please wait…" : blocked ? "Unblock student" : "Block student"}
      </button>
    </form>
  );
}
