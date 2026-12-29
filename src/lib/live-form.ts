import { mainSubjects, type Exam } from "./exams";

/** Every paper that can be used for a live exam. */
export const paperOptions = (exams: Exam[]) =>
  exams.flatMap((e) =>
    e.stages.filter((s) => mainSubjects(s).length > 0).map((s) => ({
      value: `${e.slug}.${s.slug}`,
      label: `${e.name} ${s.name} (${s.official})`,
      minutes: s.minutes,
    })),
  );
