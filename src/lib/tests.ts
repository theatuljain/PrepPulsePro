import {
  FULL_SETS, findStage, fullSectionCount, pyqYears, SECTIONAL, sectionalSubjects, subjectName,
  type Exam, type Stage,
} from "./exams";

export type TestItem = {
  id: string;
  title: string;
  note?: string;
  questions: number;
  marks: number;
  minutes: number;
};

const sizes = (stage: Stage, questions: number, minutes: number) => ({
  questions, marks: questions * stage.marks, minutes,
});

/** One subject of a year's paper gets its equal share of the time. */
export const pyqPartMinutes = (stage: Stage) => stage.sectionMinutes ?? Math.round(stage.minutes / stage.subjects.length);

/** Every practice test of a stage, as shown in lists. */
export function stageTests(exam: Exam, stage: Stage) {
  const base = `${exam.slug}.${stage.slug}`;
  const name = `${exam.name} ${stage.name}`;
  const part = fullSectionCount(stage);
  const full = sizes(stage, part * stage.subjects.length, stage.minutes);
  return {
    sectional: sectionalSubjects(exam, stage).map((key): TestItem => ({
      id: `${base}.sectional.${key}`,
      title: subjectName(stage, key),
      note: stage.subjects.includes(key) ? undefined : "Extra practice. Not part of this paper.",
      ...sizes(stage, SECTIONAL.questions, SECTIONAL.minutes),
    })),
    full: FULL_SETS.map((n): TestItem => ({ id: `${base}.full.${n}`, title: `${name} full mock test ${n}`, ...full })),
    /** Newest year first. */
    pyq: pyqYears.toReversed().map((year) => ({
      year,
      full: { id: `${base}.pyq.${year}`, title: `${name} ${year} style paper`, ...full } as TestItem,
      sectional: stage.subjects.map((key): TestItem => ({
        id: `${base}.pyq.${year}.${key}`,
        title: `${subjectName(stage, key)}, ${year} style`,
        ...sizes(stage, part, pyqPartMinutes(stage)),
      })),
    })),
  };
}

export function findTest(id: string) {
  const [examSlug, stageSlug] = id.split(".");
  const found = findStage(examSlug, stageSlug);
  if (!found) return null;
  const { sectional, full, pyq } = stageTests(found.exam, found.stage);
  const test = [...sectional, ...full, ...pyq.flatMap((p) => [p.full, ...p.sectional])].find((t) => t.id === id);
  return test ? { ...found, test } : null;
}
