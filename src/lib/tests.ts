import {
  FULL_SETS, findStage, fullParts, fullQuestions, hasSamples, mainSubjects, pyqYears, SECTIONAL, type Exam, type Stage,
} from "./exams";
import type { PaperRow } from "@/types";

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
export const pyqPartMinutes = (stage: Stage) => stage.sectionMinutes ?? Math.round(stage.minutes / mainSubjects(stage).length);

/** Every practice test of a stage, as shown in lists. */
export function stageTests(exam: Exam, stage: Stage) {
  const base = `${exam.slug}.${stage.slug}`;
  const name = `${exam.name} ${stage.name}`;
  const full = sizes(stage, fullQuestions(stage), stage.minutes);
  const samples = hasSamples(stage);
  const uploaded = (year: number | undefined, sectional: boolean) =>
    stage.papers
      .filter((p) => p.year === year && (p.sections.length === 1) === sectional)
      .map((p: PaperRow): TestItem => ({
        id: `${base}.paper.${p.id}`,
        title: p.title,
        note: p.held && `Paper of ${p.held}`,
        questions: p.count, marks: p.count * p.marks, minutes: p.minutes,
      }));
  const years = [...new Set([...(samples ? pyqYears : []), ...stage.papers.flatMap((p) => p.year ?? [])])];
  // Uploaded papers come before the sample ones.
  return {
    sectional: [...uploaded(undefined, true), ...stage.subjects.map(({ key, name, extra, count }): TestItem => ({
      id: `${base}.sectional.${key}`,
      title: name,
      note: extra ? "Extra practice. Not part of this paper." : undefined,
      ...sizes(stage, Math.min(SECTIONAL.questions, count), SECTIONAL.minutes),
    }))],
    full: [
      ...uploaded(undefined, false),
      ...(samples ? FULL_SETS : []).map((n): TestItem => ({ id: `${base}.full.${n}`, title: `${name} full mock test ${n}`, ...full })),
    ],
    /** Newest year first. */
    pyq: years.toSorted((a, b) => b - a).map((year) => {
      const sample = samples && pyqYears.includes(year);
      return {
        year,
        full: [
          ...uploaded(year, false),
          ...(sample ? [{ id: `${base}.pyq.${year}`, title: `${name} ${year} style paper`, ...full } as TestItem] : []),
        ],
        sectional: [
          ...uploaded(year, true),
          ...(sample ? fullParts(stage) : []).map(({ subject, count }): TestItem => ({
            id: `${base}.pyq.${year}.${subject.key}`,
            title: `${subject.name}, ${year} style`,
            ...sizes(stage, count, pyqPartMinutes(stage)),
          })),
        ],
      };
    }),
  };
}

export function findTest(exams: Exam[], id: string) {
  const [examSlug, stageSlug] = id.split(".");
  const found = findStage(exams, examSlug, stageSlug);
  if (!found) return null;
  const { sectional, full, pyq } = stageTests(found.exam, found.stage);
  const test = [...sectional, ...full, ...pyq.flatMap((p) => [...p.full, ...p.sectional])].find((t) => t.id === id);
  return test ? { ...found, test } : null;
}
