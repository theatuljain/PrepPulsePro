import type { SubjectKey } from "@/types";
import type { Exam, PatternRow, Stage } from "./exams";

type Row = [part: string, questions: number, marks: number, time?: string];

/** Rows without a time share the time of the row above. */
const rows = (list: Row[]): PatternRow[] =>
  list.map(([part, questions, marks, time = ""]) => ({ part, questions: `${questions}`, marks: `${marks}`, time }));

const all: SubjectKey[] = ["gk", "maths", "reasoning", "english"];
const bankNames: Stage["names"] = { english: "English Language", reasoning: "Reasoning Ability" };

/** Exams other than SSC. Subjects without questions yet are named in patternNote. */
export const otherExams: Exam[] = [
  {
    slug: "rrb-ntpc", name: "RRB NTPC", category: "Railways", screen: "rail",
    fullName: "Non-Technical Popular Categories", body: "Railway Recruitment Board",
    posts: "Station Master, Goods Train Manager, Senior Clerk, Junior Clerk",
    eligibility: "Graduate or 12th pass",
    selection: ["CBT 1", "CBT 2", "Skill test for some posts", "Document verification and medical exam"],
    stages: [
      {
        slug: "cbt-1", name: "CBT 1", official: "First stage", summary: "Screening test for CBT 2.",
        pattern: rows([["General Awareness", 40, 40, "90 min"], ["Mathematics", 30, 30], ["General Intelligence & Reasoning", 30, 30]]),
        duration: "90 minutes", patternNote: "",
        subjects: ["gk", "maths", "reasoning"], names: { maths: "Mathematics" },
        minutes: 45, marks: 1, negative: 1 / 3,
      },
      {
        slug: "cbt-2", name: "CBT 2", official: "Second stage", summary: "Counts towards the merit list.",
        pattern: rows([["General Awareness", 50, 50, "90 min"], ["Mathematics", 35, 35], ["General Intelligence & Reasoning", 35, 35]]),
        duration: "90 minutes", patternNote: "",
        subjects: ["gk", "maths", "reasoning"], names: { maths: "Mathematics" },
        minutes: 45, marks: 1, negative: 1 / 3,
      },
    ],
  },
  {
    slug: "rrb-group-d", name: "RRB Group D", category: "Railways", screen: "rail",
    fullName: "Level 1 posts", body: "Railway Recruitment Board",
    posts: "Track Maintainer, Helper, Assistant, Pointsman",
    eligibility: "10th pass or ITI",
    selection: ["CBT", "Physical test", "Document verification and medical exam"],
    stages: [{
      slug: "cbt", name: "CBT", official: "Computer Based Test", summary: "The only written stage.",
      pattern: rows([["General Science", 25, 25, "90 min"], ["Mathematics", 25, 25], ["General Intelligence & Reasoning", 30, 30], ["General Awareness & Current Affairs", 20, 20]]),
      duration: "90 minutes", patternNote: "Our tests do not have General Science questions yet.",
      subjects: ["maths", "reasoning", "gk"], names: { maths: "Mathematics" },
      minutes: 45, marks: 1, negative: 1 / 3,
    }],
  },
  {
    slug: "ibps-po", name: "IBPS PO", category: "Banking", screen: "bank",
    fullName: "Probationary Officer", body: "Institute of Banking Personnel Selection",
    posts: "Probationary Officer and Management Trainee in public sector banks",
    eligibility: "Any graduate", selection: ["Prelims", "Mains", "Interview"],
    stages: [{
      slug: "prelims", name: "Prelims", official: "Preliminary exam", summary: "Each section has its own time.",
      pattern: rows([["English Language", 30, 30, "20 min"], ["Quantitative Aptitude", 35, 30, "20 min"], ["Reasoning Ability", 35, 40, "20 min"]]),
      duration: "60 minutes", patternNote: "Our tests give 1 mark for every question.",
      subjects: ["english", "maths", "reasoning"], names: bankNames,
      minutes: 60, sectionMinutes: 20, marks: 1, negative: 0.25,
    }],
  },
  {
    slug: "sbi-clerk", name: "SBI Clerk", category: "Banking", screen: "bank",
    fullName: "Junior Associate", body: "State Bank of India",
    posts: "Junior Associate in customer support and sales",
    eligibility: "Any graduate", selection: ["Prelims", "Mains", "Local language test"],
    stages: [{
      slug: "prelims", name: "Prelims", official: "Preliminary exam", summary: "Each section has its own time.",
      pattern: rows([["English Language", 30, 30, "20 min"], ["Numerical Ability", 35, 35, "20 min"], ["Reasoning Ability", 35, 35, "20 min"]]),
      duration: "60 minutes", patternNote: "",
      subjects: ["english", "maths", "reasoning"], names: { ...bankNames, maths: "Numerical Ability" },
      minutes: 60, sectionMinutes: 20, marks: 1, negative: 0.25,
    }],
  },
  {
    slug: "upsc-cse", name: "UPSC CSE", category: "UPSC", screen: "standard",
    fullName: "Civil Services Examination", body: "Union Public Service Commission",
    posts: "IAS, IPS, IFS, IRS and other central services",
    eligibility: "Any graduate", selection: ["Prelims", "Mains", "Interview"],
    stages: [
      {
        slug: "gs-1", name: "GS Paper 1", official: "Prelims", summary: "Decides who moves to Mains.",
        pattern: rows([["General Studies Paper 1", 100, 200, "2 hours"]]),
        duration: "2 hours", patternNote: "",
        subjects: ["gk"], names: { gk: "General Studies" }, minutes: 30, marks: 2, negative: 2 / 3,
      },
      {
        slug: "csat", name: "CSAT", official: "Prelims, Paper 2", summary: "Qualifying paper.",
        pattern: rows([["General Studies Paper 2", 80, 200, "2 hours"]]),
        duration: "2 hours", patternNote: "You need 33% in this paper. Its marks do not count for merit.",
        subjects: ["reasoning", "maths", "english"], names: { maths: "Basic Numeracy", reasoning: "Logical Reasoning" },
        minutes: 60, marks: 2.5, negative: 2.5 / 3,
      },
    ],
  },
  {
    slug: "ctet", name: "CTET", category: "Teaching", screen: "standard",
    fullName: "Central Teacher Eligibility Test", body: "Central Board of Secondary Education",
    posts: "Teacher of Classes 1 to 5 or Classes 6 to 8",
    eligibility: "D.El.Ed or B.Ed", selection: ["Paper 1 or Paper 2", "Certificate for those who score 60% or more"],
    stages: [{
      slug: "paper-1", name: "Paper 1", official: "Classes 1 to 5", summary: "For teachers of Classes 1 to 5.",
      pattern: rows([["Child Development & Pedagogy", 30, 30, "150 min"], ["Language 1", 30, 30], ["Language 2", 30, 30], ["Mathematics", 30, 30], ["Environmental Studies", 30, 30]]),
      duration: "150 minutes", patternNote: "Our tests do not have Child Development or Environmental Studies questions yet.",
      subjects: ["hindi", "english", "maths"], names: { hindi: "Language 1: Hindi", english: "Language 2: English", maths: "Mathematics" },
      minutes: 45, marks: 1, negative: 0,
    }],
  },
  {
    slug: "nda", name: "NDA", category: "Defence", screen: "standard",
    fullName: "National Defence Academy", body: "Union Public Service Commission",
    posts: "Officer cadet in the Army, Navy and Air Force",
    eligibility: "12th pass or appearing", selection: ["Written exam", "SSB interview", "Medical exam"],
    stages: [
      {
        slug: "maths", name: "Mathematics", official: "Written exam, Paper 1", summary: "One subject.",
        pattern: rows([["Mathematics", 120, 300, "2 hours 30 min"]]),
        duration: "2 hours 30 minutes", patternNote: "",
        subjects: ["maths"], names: { maths: "Mathematics" }, minutes: 30, marks: 2.5, negative: 2.5 / 3,
      },
      {
        slug: "gat", name: "General Ability", official: "Written exam, Paper 2", summary: "English and general knowledge.",
        pattern: rows([["English", 50, 200, "2 hours 30 min"], ["General Knowledge", 100, 400]]),
        duration: "2 hours 30 minutes", patternNote: "",
        subjects: ["english", "gk"], names: { gk: "General Knowledge" }, minutes: 40, marks: 4, negative: 4 / 3,
      },
    ],
  },
  {
    slug: "afcat", name: "AFCAT", category: "Defence", screen: "standard",
    fullName: "Air Force Common Admission Test", body: "Indian Air Force",
    posts: "Officer in the Flying Branch and Ground Duty",
    eligibility: "Graduate", selection: ["Online test", "AFSB interview", "Medical exam"],
    stages: [{
      slug: "online", name: "Online test", official: "Computer Based Test", summary: "One paper for all branches.",
      pattern: rows([["General Awareness, Verbal, Numerical, Reasoning & Military Aptitude", 100, 300, "2 hours"]]),
      duration: "2 hours", patternNote: "",
      subjects: all, names: { english: "Verbal Ability", maths: "Numerical Ability", reasoning: "Reasoning & Military Aptitude" },
      minutes: 50, marks: 3, negative: 1,
    }],
  },
  {
    slug: "upsssc-pet", name: "UPSSSC PET", category: "State Govt", screen: "standard",
    fullName: "Preliminary Eligibility Test", body: "UP Subordinate Services Selection Commission",
    posts: "Many Group C posts in Uttar Pradesh",
    eligibility: "10th pass", selection: ["PET", "Main exam of each post"],
    stages: [{
      slug: "pet", name: "Written exam", official: "PET", summary: "One paper for many posts.",
      pattern: rows([["History, Geography, Polity, Economy, Science & Current Affairs", 50, 50, "2 hours"], ["Hindi & English", 20, 20], ["Maths, Reasoning, Graphs & Tables", 30, 30]]),
      duration: "2 hours", patternNote: "",
      subjects: ["gk", "hindi", "english", "maths", "reasoning"], minutes: 50, marks: 1, negative: 0.25,
    }],
  },
  {
    slug: "up-police", name: "UP Police Constable", category: "Police", screen: "standard",
    fullName: "Constable", body: "UP Police Recruitment and Promotion Board",
    posts: "Constable in Civil Police and the Provincial Armed Constabulary",
    eligibility: "12th pass", selection: ["Written exam", "Document verification and physical standard test", "Physical test"],
    stages: [{
      slug: "written", name: "Written exam", official: "Constable", summary: "Four subjects.",
      pattern: rows([["General Knowledge", 38, 76, "2 hours"], ["General Hindi", 37, 74], ["Numerical & Mental Ability", 38, 76], ["Mental Aptitude, IQ & Reasoning", 37, 74]]),
      duration: "2 hours", patternNote: "",
      subjects: ["gk", "hindi", "maths", "reasoning"],
      names: { gk: "General Knowledge", hindi: "General Hindi", maths: "Numerical & Mental Ability", reasoning: "Mental Aptitude & Reasoning" },
      minutes: 50, marks: 2, negative: 0.5,
    }],
  },
];
