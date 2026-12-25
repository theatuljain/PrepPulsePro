import { exams } from "./exams";

export const paperOptions = exams.flatMap((e) =>
  e.stages.map((s) => ({
    value: `${e.slug}.${s.slug}`,
    label: `${e.name} ${s.name} (${s.official})`,
    minutes: s.minutes,
  })),
);
