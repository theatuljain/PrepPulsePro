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
  unseen: "bg-[#1212d6]",
  skipped: "bg-[#1212d6]",
  answered: "rounded-lg bg-[#107a10]",
  marked: "rounded-full bg-[#c4161c]",
  "answered-marked": "rounded-full border-3 border-[#107a10] bg-[#c4161c]",
};

/** One number in the SSC question panel. */
export function SscMark({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <span className={`flex h-7 w-full items-center justify-center text-sm font-bold text-white tabular-nums ${look[status]}`}>
      {children}
    </span>
  );
}
