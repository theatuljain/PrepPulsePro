export type Status = "unseen" | "skipped" | "answered" | "marked" | "answered-marked";

export const statusLabel: Record<Status, string> = {
  answered: "Answered",
  skipped: "Skipped",
  marked: "Marked for review",
  "answered-marked": "Answered and marked",
  unseen: "Not visited",
};

// Each state has its own shape as well as colour, as in the real exam.
const look: Record<Status, string> = {
  answered: "rounded-t-[45%] rounded-b-sm bg-done text-white",
  skipped: "rounded-b-[45%] rounded-t-sm bg-skip text-white",
  marked: "rounded-full bg-mark text-white",
  "answered-marked": "rounded-full bg-mark text-white",
  unseen: "rounded-sm border border-[#8a96ad] bg-white text-ink",
};

export function Marker({
  status,
  children,
  className = "size-10",
}: {
  status: Status;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center text-base font-semibold tabular-nums ${look[status]} ${className}`}
    >
      {children}
      {status === "answered-marked" && (
        <span className="absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full border-2 border-white bg-done" />
      )}
    </span>
  );
}
