import "server-only";
import { MongoClient, type Binary, type Collection } from "mongodb";
import type { Affair, Attempt, BankQuestion, LiveExam, PaperRow, PracticeAttempt, QuestionReport } from "@/types";
import type { CategoryRow, ExamRow, SubjectRow } from "./exams";

/** All saved data is in MongoDB. The address is MONGODB_URI in .env.local, or in the hosting settings. */
type Admin = { username: string; salt: string; hash: string; secret: string };
type Row<T> = T & { _id: string };

// Kept across reloads, so the site does not open a new connection each time.
const shared = globalThis as unknown as { mongo?: MongoClient };

function table<T>(name: string): Collection<Row<T>> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set, so nothing can be read or saved.");
  shared.mongo ??= new MongoClient(uri, {
    ignoreUndefined: true,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });
  return shared.mongo.db().collection<Row<T>>(name);
}

/** Each row's _id is its own id, so the database refuses duplicates. */
export const tables = {
  /** At most one row, with the _id "admin". */
  admin: () => table<Admin>("admin"),
  live: () => table<LiveExam>("live"),
  attempts: () => table<Attempt>("attempts"),
  practice: () => table<PracticeAttempt>("practice"),
  /** The _id is the question id and the reason. */
  reports: () => table<QuestionReport>("reports"),
  affairs: () => table<Affair>("affairs"),
  /** The _id of these three is the slug. */
  categories: () => table<CategoryRow>("categories"),
  exams: () => table<ExamRow>("exams"),
  subjects: () => table<SubjectRow>("subjects"),
  questions: () => table<BankQuestion>("questions"),
  papers: () => table<PaperRow>("papers"),
  /** Pictures of questions. They are small, so they are kept in the database. */
  images: () => table<{ paper: string; type: string; data: Binary }>("images"),
};

export const findAdmin = () => tables.admin().findOne({ _id: "admin" });
export const findLive = (id: string) => tables.live().findOne({ _id: String(id) });
export const listLive = () => tables.live().find().toArray();
export const listReports = () => tables.reports().find().toArray();
export const listAffairs = () => tables.affairs().find().sort({ uploadedAt: -1 }).toArray();
export const countJoined = (liveId: string) => tables.attempts().countDocuments({ liveId: String(liveId) });

/** Every live exam attempt for the admin pages, without the chosen options. */
export const listAttempts = () =>
  tables.attempts().find().project<Omit<Attempt, "answers">>({ _id: 0, answers: 0 }).toArray();

export const countPractice = () => tables.practice().countDocuments();
export const latestPractice = (limit: number) => tables.practice().find().sort({ submittedAt: -1 }).limit(limit).toArray();
/** How often each practice test was submitted. The _id is the test id. */
export const practiceCounts = () =>
  tables.practice().aggregate<{ _id: string; count: number }>([{ $group: { _id: "$testId", count: { $sum: 1 } } }]).toArray();

export const findQuestion = (id: string) => tables.questions().findOne({ _id: String(id) });

/** The sample questions of the bank. Questions of uploaded papers are not used for other tests. */
export const inBank = { paper: { $exists: false } };

/** Questions in the bank for each subject. */
export async function questionCounts() {
  const rows = await tables.questions().aggregate<{ _id: string; n: number }>([{ $match: inBank }, { $group: { _id: "$subject", n: { $sum: 1 } } }]).toArray();
  return Object.fromEntries(rows.map((r) => [r._id, r.n])) as Record<string, number>;
}
