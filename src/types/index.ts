export type SubjectKey = "reasoning" | "gk" | "maths" | "english" | "hindi";

/** What the browser receives: never includes the answer. */
export type Question = { id: string; text: string; options: string[] };

export type PaperSection = {
  key: SubjectKey;
  name: string;
  questions: Question[];
};

/** Which test screen a paper opens in. SSC, banking and railway exams have a look of their own. */
export type ExamScreen = "ssc" | "bank" | "rail" | "standard";

export type PaperMeta = {
  /** Missing in tests saved by an older version of the site. */
  exam?: string;
  stage?: string;
  screen: ExamScreen;
  title: string;
  subtitle: string;
  minutes: number;
  /** Set when each section has its own time and closes when it ends. */
  sectionMinutes?: number;
  marks: number;
  negative: number;
  sections: { name: string; count: number }[];
  note?: string;
  backHref: string;
};

export type Paper = PaperMeta & { paper: PaperSection[] };

export type TestRef = { kind: "practice" | "live"; id: string };

export type SectionResult = {
  name: string;
  total: number;
  correct: number;
  wrong: number;
  score: number;
};

export type Result = {
  score: number;
  max: number;
  correct: number;
  wrong: number;
  unattempted: number;
  sections: SectionResult[];
  /** null while a live exam is still open, so answers cannot leak. */
  solutions: Record<string, { answer: number; explanation: string }> | null;
  rank?: number;
  participants?: number;
  late?: boolean;
};

export type LiveExam = {
  id: string;
  title: string;
  exam: string;
  stage: string;
  set: number;
  startAt: number;
  endAt: number;
  minutes: number;
};

/** A finished practice test, kept so students can see a rank. */
export type PracticeAttempt = {
  id: string;
  testId: string;
  name: string;
  score: number;
  max: number;
  submittedAt: number;
};

export type Ranking = {
  participants: number;
  /** Missing when the test was submitted late. */
  rank?: number;
  top: { name: string; score: number; max: number; rank: number; you: boolean }[];
};

export type Attempt = {
  id: string;
  liveId: string;
  name: string;
  startedAt: number;
  deadline: number;
  submittedAt?: number;
  late?: boolean;
  answers?: Record<string, number>;
  score?: number;
  max?: number;
};

export type ReportReason = "question" | "answer" | "solution" | "format";

/** One row for each question and reason, so repeated reports only raise the count. */
export type QuestionReport = {
  questionId: string;
  reason: ReportReason;
  count: number;
  /** The test it was last reported from. */
  test: string;
  lastAt: number;
};

/** A PDF of current affairs that the owner uploaded for one month. */
export type Affair = {
  id: string;
  /** Such as 2026-12. */
  month: string;
  title: string;
  /** In bytes. */
  size: number;
  uploadedAt: number;
};

/** A practice test the student saved, kept in the browser. */
export type SavedTest = { id: string; savedAt: number };

/** A question the student saved, kept in the browser. */
export type SavedQuestion = Question & {
  exam: string;
  stage: string;
  test: TestRef;
  source: string;
  savedAt: number;
};

/** One finished test in the student's own report, kept in the browser. */
export type TestRecord = Pick<Result, "score" | "max" | "correct" | "wrong" | "unattempted" | "sections"> & {
  test: TestRef;
  title: string;
  exam: string;
  stage: string;
  usedMs: number;
  at: number;
};
