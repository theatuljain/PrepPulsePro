import type { Status } from "./marker";

export const sscSymbols: Record<Status, string> = {
  unseen: "Not answered",
  skipped: "Not answered",
  answered: "Answered",
  marked: "Marked for review, no answer saved",
  "answered-marked": "Answered and marked for review",
};

// Shape changes with colour, so the states do not depend on colour alone.
const look: Record<Status, string> = {
  unseen: "bg-[#1212d6] text-white",
  skipped: "bg-[#1212d6] text-white",
  answered: "rounded-lg bg-[#107a10] text-white",
  marked: "rounded-full bg-mark text-black",
  "answered-marked": "rounded-full bg-mark text-black",
};

/** One number in the SSC question panel. */
export function SscMark({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <span className={`relative flex h-7 w-full items-center justify-center text-sm font-bold tabular-nums ${look[status]}`}>
      {children}
      {status === "answered-marked" && (
        <span aria-hidden className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-[#107a10]" />
      )}
    </span>
  );
}
