import type { ExamScreen, PaperRow } from "@/types";

export type PatternRow = {
  part: string;
  questions: string;
  marks: string;
  /** Empty when the row shares its time with the row above. */
  time: string;
  /** Must be passed, but does not count towards merit. */
  qualifying?: boolean;
};

/** A subject as one paper uses it. */
export type StageSubject = {
  key: string;
  /** What this exam calls the subject. */
  name: string;
  /** Extra sectional practice that is not part of the paper itself. */
  extra?: boolean;
  /** Questions in the bank. */
  count: number;
};

type StageBase = {
  slug: string;
  name: string;
  official: string;
  summary: string;
  /** The real exam's pattern, shown as information. */
  pattern: PatternRow[];
  /** Total time of the real stage. */
  duration: string;
  patternNote: string;
  minutes: number;
  /** Set when every section of a full paper has its own time. */
  sectionMinutes?: number;
  marks: number;
  negative: number;
  hidden?: boolean;
};

type ExamBase = {
  slug: string;
  name: string;
  fullName: string;
  /** The slug of its category. */
  category: string;
  /** Who holds the exam. */
  body: string;
  /** Where the official notices are. */
  website?: string;
  screen: ExamScreen;
  posts: string;
  eligibility: string;
  /** Every step of the selection, in order. */
  selection: string[];
  order: number;
  hidden?: boolean;
};

/** Rows as the admin saves them in the database. */
export type CategoryRow = { slug: string; name: string; about: string; icon: string; order: number; hidden?: boolean };
export type SubjectRow = { slug: string; name: string; topics: string[]; order: number };
export type StageRow = StageBase & { subjects: { key: string; name?: string; extra?: boolean }[] };
export type ExamRow = ExamBase & { stages: StageRow[] };

/** The same data as the website uses it: only subjects that have questions, with their names filled in. */
export type Stage = StageBase & { subjects: StageSubject[]; papers: PaperRow[] };
export type Exam = ExamBase & { stages: Stage[] };
export type Catalog = { categories: CategoryRow[]; exams: Exam[]; subjects: SubjectRow[] };

export const screens: Record<ExamScreen, string> = {
  ssc: "SSC exam screen",
  bank: "Banking exam screen",
  rail: "Railway exam screen",
  standard: "Standard screen",
};

/** Marks as text. Many exams take away a third of a question's marks. */
export const markText = (n: number) => (n === 1 / 3 ? "1/3" : String(Math.round(n * 100) / 100));

export const pyqYears = [2023, 2024, 2025];
export const SECTIONAL = { questions: 25, minutes: 15 };
/** Prototype size. The real paper has 100; raise this once the bank is larger. */
export const FULL_QUESTIONS = 40;
export const FULL_SETS = [1, 2];

export const findExam = (exams: Exam[], slug: string) => exams.find((e) => e.slug === slug);

export function findStage(exams: Exam[], examSlug: string, stageSlug: string) {
  const exam = findExam(exams, examSlug);
  const stage = exam?.stages.find((s) => s.slug === stageSlug);
  return exam && stage ? { exam, stage } : null;
}

/** The subjects of the paper itself, without extra practice. */
export const mainSubjects = (stage: Stage) => stage.subjects.filter((s) => !s.extra);

/** Each subject of a full paper with its number of questions. */
export function fullParts(stage: Stage) {
  const main = mainSubjects(stage);
  const share = Math.min(SECTIONAL.questions, Math.floor(FULL_QUESTIONS / main.length));
  return main.map((subject) => ({ subject, count: Math.min(share, subject.count) }));
}

export const fullQuestions = (stage: Stage) => fullParts(stage).reduce((sum, p) => sum + p.count, 0);

/** Sample papers are made from the question bank, so they need a subject with questions. */
export const hasSamples = (stage: Stage) => mainSubjects(stage).length > 0;

export const testCount = (exam: Exam) =>
  exam.stages.reduce(
    (n, s) => n + s.papers.length + s.subjects.length + (hasSamples(s) ? FULL_SETS.length + pyqYears.length * (1 + mainSubjects(s).length) : 0),
    0,
  );
