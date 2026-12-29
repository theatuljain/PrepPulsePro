import { useCatalog } from "./catalog-context";

/** Exam filter that lists only the exams the student has data for. */
export function ExamPills({
  counts,
  active,
  onPick,
}: {
  counts: Record<string, number>;
  active: string;
  onPick: (exam: string) => void;
}) {
  const { exams } = useCatalog();
  const total = Object.values(counts).reduce((t, n) => t + n, 0);
  const pills = [["", "All exams", total] as const, ...exams.filter((e) => counts[e.slug]).map((e) => [e.slug, e.name, counts[e.slug]] as const)];
  return (
    <div role="group" aria-label="Exam" className="flex flex-wrap gap-2">
      {pills.map(([value, label, count]) => (
        <button
          key={value}
          aria-pressed={active === value}
          onClick={() => onPick(value)}
          className={`min-h-11 rounded-full border px-4 font-semibold transition-colors ${
            active === value ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"
          }`}
        >
          {label} ({count})
        </button>
      ))}
    </div>
  );
}

export const countBy = (keys: string[]) =>
  keys.reduce<Record<string, number>>((all, k) => ({ ...all, [k]: (all[k] ?? 0) + 1 }), {});
