export type SubjectKey = "reasoning" | "gk" | "maths" | "english" | "hindi";

/** What the browser receives: never includes the answer. */
export type Question = { id: string; text: string; options: string[] };

export type PaperSection = {
  key: SubjectKey;
  name: string;
  questions: Question[];
};

export type PaperMeta = {
  title: string;
  subtitle: string;
  minutes: number;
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
