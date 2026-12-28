import type { ExamScreen, SubjectKey } from "@/types";
import { otherExams } from "./other-exams";

export const subjects: Record<SubjectKey, string> = {
  reasoning: "General Intelligence & Reasoning",
  gk: "General Awareness",
  maths: "Quantitative Aptitude",
  english: "English",
  hindi: "Hindi (हिंदी)",
};

export const topics: Record<SubjectKey, string[]> = {
  reasoning: ["Analogy", "Series", "Coding and decoding", "Blood relations", "Syllogism", "Direction sense", "Ranking", "Venn diagrams"],
  gk: ["History", "Polity", "Geography", "Economy", "General science", "Static GK", "Awards and sports"],
  maths: ["Percentage", "Profit and loss", "Interest", "Ratio", "Time and work", "Speed and distance", "Algebra", "Geometry", "Trigonometry"],
  english: ["Synonyms and antonyms", "Spelling", "Idioms", "One-word substitution", "Error spotting", "Active and passive voice", "Direct and indirect speech"],
  hindi: ["पर्यायवाची", "विलोम", "संधि", "समास", "मुहावरे", "शुद्ध वर्तनी", "उपसर्ग और प्रत्यय"],
};

export type PatternRow = {
  part: string;
  questions: string;
  marks: string;
  /** Empty when the row shares its time with the row above. */
  time: string;
  /** Must be passed, but does not count towards merit. */
  qualifying?: boolean;
};

export type Stage = {
  slug: string;
  name: string;
  official: string;
  summary: string;
  /** The real exam's pattern, shown as information. */
  pattern: PatternRow[];
  /** Total time of the real stage. */
  duration: string;
  patternNote: string;
  /** What our tests for this stage use. */
  subjects: SubjectKey[];
  /** What this exam calls a subject, when it differs. */
  names?: Partial<Record<SubjectKey, string>>;
  minutes: number;
  /** Set when every section of a full paper has its own time. */
  sectionMinutes?: number;
  marks: number;
  negative: number;
};

export type Exam = {
  slug: string;
  name: string;
  fullName: string;
  /** One of the names in catalog.ts. */
  category: string;
  /** Who holds the exam. */
  body: string;
  screen: ExamScreen;
  posts: string;
  eligibility: string;
  /** Every step of the selection, in order. */
  selection: string[];
  stages: Stage[];
};

const four: SubjectKey[] = ["reasoning", "gk", "maths", "english"];

const sscExams: Omit<Exam, "category" | "body">[] = [
  {
    slug: "cgl",
    name: "SSC CGL",
    fullName: "Combined Graduate Level",
    screen: "ssc",
    posts: "Income Tax Inspector, Assistant Section Officer, Auditor, Tax Assistant",
    eligibility: "Bachelor's degree",
    selection: ["Tier 1", "Tier 2", "Document verification"],
    stages: [
      {
        slug: "pre",
        name: "Pre",
        official: "Tier 1",
        summary: "Four subjects in one hour. Qualifies you for Mains.",
        pattern: [
          { part: "General Intelligence & Reasoning", questions: "25", marks: "50", time: "60 min" },
          { part: "General Awareness", questions: "25", marks: "50", time: "" },
          { part: "Quantitative Aptitude", questions: "25", marks: "50", time: "" },
          { part: "English Comprehension", questions: "25", marks: "50", time: "" },
        ],
        duration: "60 minutes",
        patternNote: "2 marks for a correct answer, 0.50 deducted for a wrong one.",
        subjects: four,
        minutes: 60,
        marks: 2,
        negative: 0.5,
      },
      {
        slug: "mains",
        name: "Mains",
        official: "Tier 2, Paper 1",
        summary: "Decides your final merit. Harder questions with higher negative marking.",
        pattern: [
          { part: "Mathematical Abilities", questions: "30", marks: "90", time: "60 min" },
          { part: "Reasoning & General Intelligence", questions: "30", marks: "90", time: "" },
          { part: "English Language & Comprehension", questions: "45", marks: "135", time: "60 min" },
          { part: "General Awareness", questions: "25", marks: "75", time: "" },
          { part: "Computer Knowledge", questions: "20", marks: "60", time: "15 min", qualifying: true },
          { part: "Data Entry Speed Test", questions: "One task", marks: "", time: "15 min", qualifying: true },
        ],
        duration: "2 hours 30 minutes",
        patternNote: "3 marks for a correct answer, 1 deducted for a wrong one.",
        subjects: ["maths", "reasoning", "english", "gk"],
        minutes: 60,
        marks: 3,
        negative: 1,
      },
    ],
  },
  {
    slug: "chsl",
    name: "SSC CHSL",
    fullName: "Combined Higher Secondary Level",
    screen: "ssc",
    posts: "Lower Division Clerk, Junior Secretariat Assistant, Data Entry Operator",
    eligibility: "Class 12 pass",
    selection: ["Tier 1", "Tier 2 with typing or skill test", "Document verification"],
    stages: [
      {
        slug: "pre",
        name: "Pre",
        official: "Tier 1",
        summary: "Four subjects in one hour. Qualifies you for Mains.",
        pattern: [
          { part: "English Language", questions: "25", marks: "50", time: "60 min" },
          { part: "General Intelligence", questions: "25", marks: "50", time: "" },
          { part: "Quantitative Aptitude", questions: "25", marks: "50", time: "" },
          { part: "General Awareness", questions: "25", marks: "50", time: "" },
        ],
        duration: "60 minutes",
        patternNote: "2 marks for a correct answer, 0.50 deducted for a wrong one.",
        subjects: ["english", "reasoning", "maths", "gk"],
        minutes: 60,
        marks: 2,
        negative: 0.5,
      },
      {
        slug: "mains",
        name: "Mains",
        official: "Tier 2",
        summary: "Decides your final merit and includes a typing or skill test.",
        pattern: [
          { part: "Mathematical Abilities", questions: "30", marks: "90", time: "60 min" },
          { part: "Reasoning & General Intelligence", questions: "30", marks: "90", time: "" },
          { part: "English Language & Comprehension", questions: "40", marks: "120", time: "60 min" },
          { part: "General Awareness", questions: "20", marks: "60", time: "" },
          { part: "Computer Knowledge", questions: "15", marks: "45", time: "15 min", qualifying: true },
          { part: "Skill or typing test", questions: "One task", marks: "", time: "Varies by post", qualifying: true },
        ],
        duration: "2 hours 15 minutes, plus the typing test",
        patternNote: "3 marks for a correct answer, 1 deducted for a wrong one.",
        subjects: ["maths", "reasoning", "english", "gk"],
        minutes: 60,
        marks: 3,
        negative: 1,
      },
    ],
  },
  {
    slug: "mts",
    name: "SSC MTS",
    fullName: "Multi Tasking Staff & Havaldar",
    screen: "ssc",
    posts: "Multi Tasking Staff, Havaldar in CBIC and CBN",
    eligibility: "Class 10 pass",
    selection: ["Computer based exam (both sessions)", "Physical test, for Havaldar only", "Document verification"],
    stages: [
      {
        slug: "session-1",
        name: "Session 1",
        official: "Computer Based Exam",
        summary: "Maths and Reasoning, with no negative marking. Held on the same day as Session 2.",
        pattern: [
          { part: "Numerical & Mathematical Ability", questions: "20", marks: "60", time: "45 min" },
          { part: "Reasoning & Problem Solving", questions: "20", marks: "60", time: "" },
        ],
        duration: "45 minutes",
        patternNote: "3 marks for a correct answer. No negative marking.",
        subjects: ["maths", "reasoning"],
        minutes: 45,
        marks: 3,
        negative: 0,
      },
      {
        slug: "session-2",
        name: "Session 2",
        official: "Computer Based Exam",
        summary: "General Awareness and English. Your merit is based on this session.",
        pattern: [
          { part: "General Awareness", questions: "25", marks: "75", time: "45 min" },
          { part: "English Language & Comprehension", questions: "25", marks: "75", time: "" },
        ],
        duration: "45 minutes",
        patternNote: "3 marks for a correct answer, 1 deducted for a wrong one.",
        subjects: ["gk", "english"],
        minutes: 45,
        marks: 3,
        negative: 1,
      },
    ],
  },
  {
    slug: "cpo",
    name: "SSC CPO",
    fullName: "Sub-Inspector in Delhi Police and CAPF",
    screen: "ssc",
    posts: "Sub-Inspector in Delhi Police, BSF, CISF, CRPF, ITBP and SSB",
    eligibility: "Bachelor's degree",
    selection: ["Paper 1", "Physical tests", "Paper 2", "Medical exam and document verification"],
    stages: [
      {
        slug: "pre",
        name: "Pre",
        official: "Paper 1",
        summary: "Four subjects. Qualifies you for the physical tests and Paper 2.",
        pattern: [
          { part: "General Intelligence & Reasoning", questions: "50", marks: "50", time: "120 min" },
          { part: "General Knowledge & Awareness", questions: "50", marks: "50", time: "" },
          { part: "Quantitative Aptitude", questions: "50", marks: "50", time: "" },
          { part: "English Comprehension", questions: "50", marks: "50", time: "" },
        ],
        duration: "2 hours",
        patternNote: "1 mark for a correct answer, 0.25 deducted for a wrong one.",
        subjects: four,
        minutes: 60,
        marks: 1,
        negative: 0.25,
      },
      {
        slug: "mains",
        name: "Mains",
        official: "Paper 2",
        summary: "A full paper on English only.",
        pattern: [
          { part: "English Language & Comprehension", questions: "200", marks: "200", time: "120 min" },
        ],
        duration: "2 hours",
        patternNote: "1 mark for a correct answer, 0.25 deducted for a wrong one.",
        subjects: ["english"],
        minutes: 30,
        marks: 1,
        negative: 0.25,
      },
    ],
  },
  {
    slug: "gd",
    name: "SSC GD",
    fullName: "Constable (General Duty)",
    screen: "ssc",
    posts: "Constable in BSF, CISF, CRPF, ITBP, SSB, Assam Rifles and SSF",
    eligibility: "Class 10 pass",
    selection: ["Written exam", "Physical tests", "Medical exam and document verification"],
    stages: [
      {
        slug: "cbe",
        name: "Written exam",
        official: "Computer Based Exam",
        summary: "The only written stage. Physical and medical tests follow.",
        pattern: [
          { part: "General Intelligence & Reasoning", questions: "20", marks: "40", time: "60 min" },
          { part: "General Knowledge & Awareness", questions: "20", marks: "40", time: "" },
          { part: "Elementary Mathematics", questions: "20", marks: "40", time: "" },
          { part: "English or Hindi", questions: "20", marks: "40", time: "" },
        ],
        duration: "60 minutes",
        patternNote: "2 marks for a correct answer, 0.25 deducted for a wrong one.",
        subjects: ["reasoning", "gk", "maths", "hindi"],
        minutes: 60,
        marks: 2,
        negative: 0.25,
      },
    ],
  },
];

export const exams: Exam[] = [
  ...sscExams.map((e) => ({ ...e, category: "SSC", body: "Staff Selection Commission" })),
  ...otherExams,
];

export const examsOf = (category: string) => exams.filter((e) => e.category === category);

export const subjectName = (stage: Stage, key: SubjectKey) => stage.names?.[key] ?? subjects[key];

/** Marks as text. Many exams take away a third of a question's marks. */
export const markText = (n: number) => (n === 1 / 3 ? "1/3" : String(Math.round(n * 100) / 100));

export const pyqYears = [2023, 2024, 2025];
export const SECTIONAL = { questions: 25, minutes: 15 };
/** Prototype size. The real paper has 100; raise this once the bank is larger. */
export const FULL_QUESTIONS = 40;

export const findExam = (slug: string) => exams.find((e) => e.slug === slug);

export function findStage(examSlug: string, stageSlug: string) {
  const exam = findExam(examSlug);
  const stage = exam?.stages.find((s) => s.slug === stageSlug);
  return exam && stage ? { exam, stage } : null;
}

/** SSC stages offer Hindi as extra sectional practice. */
export const sectionalSubjects = (exam: Exam, stage: Stage): SubjectKey[] =>
  exam.category !== "SSC" || stage.subjects.includes("hindi") ? stage.subjects : [...stage.subjects, "hindi"];

export const FULL_SETS = [1, 2];

export const testCount = (exam: Exam) =>
  exam.stages.reduce((n, s) => n + sectionalSubjects(exam, s).length + FULL_SETS.length + pyqYears.length * (1 + s.subjects.length), 0);

export const fullSectionCount = (stage: Stage) =>
  Math.min(SECTIONAL.questions, Math.floor(FULL_QUESTIONS / stage.subjects.length));
