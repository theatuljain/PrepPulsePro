import type { TestRecord } from "@/types";
import { currentTime, toIstInput } from "./time";

export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

const DAY = 86400_000;
/** The day in India, such as 2026-12-29. */
const day = (ms: number) => toIstInput(ms).slice(0, 10);

/** Days in a row with a test. Today does not break it before it is over. */
export function streak(history: TestRecord[], now = currentTime()) {
  const days = new Set(history.map((r) => day(r.at)));
  let at = days.has(day(now)) ? now : now - DAY;
  let count = 0;
  for (; days.has(day(at)); at -= DAY) count++;
  return count;
}

/** Subjects from the lowest accuracy to the highest. A few answers say too little, so those subjects are left out. */
export function subjectAccuracy(history: TestRecord[]) {
  const all = new Map<string, { correct: number; answered: number }>();
  for (const s of history.flatMap((r) => r.sections)) {
    const row = all.get(s.name) ?? { correct: 0, answered: 0 };
    all.set(s.name, { correct: row.correct + s.correct, answered: row.answered + s.correct + s.wrong });
  }
  return [...all]
    .filter(([, s]) => s.answered >= 5)
    .map(([name, s]) => ({ name, ...s, accuracy: percent(s.correct, s.answered) }))
    .sort((a, b) => a.accuracy - b.accuracy);
}
