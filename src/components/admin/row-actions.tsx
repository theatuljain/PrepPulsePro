"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useActionState } from "react";
import type { FormState } from "@/app/admin/actions";
import { moveRow, setHidden } from "@/app/admin/exam-actions";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
type Target = { kind: "category" | "exam" | "stage" | "subject"; id: string; stage?: string; name: string };

const Hidden = ({ values }: { values: Record<string, string | undefined> }) =>
  Object.entries(values).map(([name, value]) => value !== undefined && <input key={name} type="hidden" name={name} value={value} />);

/** Up and down buttons. The order here is the order on the website. */
export function MoveButtons({ kind, id, stage, name, first, last }: Target & { first: boolean; last: boolean }) {
  const [, move, pending] = useActionState(moveRow, {});
  return (
    <form action={move} className="flex">
      <Hidden values={{ kind, id, stage }} />
      {([["up", ChevronUp, first], ["down", ChevronDown, last]] as const).map(([step, Icon, end]) => (
        <button key={step} name="step" value={step} disabled={end || pending} aria-label={`Move ${name} ${step}`} title={`Move ${step}`}
          className="grid size-11 place-items-center rounded-lg enabled:hover:bg-mist disabled:opacity-30">
          <Icon aria-hidden className="size-5" />
        </button>
      ))}
    </form>
  );
}

export function HideButton({ kind, id, stage, name, hidden }: Target & { hidden: boolean }) {
  const [, change, pending] = useActionState(setHidden, {});
  return (
    <form action={change}>
      <Hidden values={{ kind, id, stage, hidden: String(!hidden) }} />
      <button className="btn btn-plain px-4" disabled={pending} aria-label={`${hidden ? "Show" : "Hide"} ${name}`}>
        {hidden ? "Show" : "Hide"}
      </button>
    </form>
  );
}

/** Asks first. When the row is still in use, the reason appears above the button. */
export function DeleteButton({ action, id, stage, name, warning = "" }: { action: Action; id: string; stage?: string; name: string; warning?: string }) {
  const [state, remove, pending] = useActionState(action, {});
  return (
    <form action={remove} onSubmit={(e) => !confirm(`Delete “${name}”? ${warning}`.trim()) && e.preventDefault()}>
      <Hidden values={{ id, stage }} />
      {state.error && <p role="alert" className="mb-3 max-w-xl font-semibold text-skip">{state.error}</p>}
      <button className="btn border-2 border-skip bg-white text-skip hover:bg-skip hover:text-white" disabled={pending}>
        {pending ? "Deleting…" : `Delete ${name}`}
      </button>
    </form>
  );
}
