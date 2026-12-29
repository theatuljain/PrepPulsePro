// Prepares the database: indexes, then the first exams, subjects and questions.
// Safe to run again. A table that already has rows is left alone, so nothing the admin changed or deleted comes back.
import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db();
await Promise.all([
  db.collection("attempts").createIndex({ liveId: 1, score: -1 }),
  db.collection("practice").createIndex({ testId: 1, score: -1, submittedAt: 1 }),
  db.collection("reports").createIndex({ questionId: 1 }),
  db.collection("questions").createIndex({ subject: 1, order: 1 }),
  db.collection("questions").createIndex({ paper: 1, order: 1 }),
  db.collection("images").createIndex({ paper: 1 }),
  // One account for each Google account and each email.
  db.collection("students").createIndex({ email: 1 }, { unique: true }),
  db.collection("students").createIndex({ googleId: 1 }, { unique: true, sparse: true }),
  db.collection("students").createIndex({ createdAt: -1 }),
  // Old logins are removed by MongoDB.
  db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  db.collection("sessions").createIndex({ studentId: 1 }),
  db.collection("records").createIndex({ studentId: 1, at: -1 }),
  db.collection("saved").createIndex({ studentId: 1, savedAt: -1 }),
  db.collection("mistakes").createIndex({ studentId: 1, at: -1 }),
]);

for (const name of ["categories", "subjects", "questions", "exams"]) {
  const table = db.collection(name);
  const before = await table.countDocuments();
  if (before === 0) {
    const rows = JSON.parse(readFileSync(new URL(`seed/${name}.json`, import.meta.url), "utf8"));
    await table.insertMany(rows.map((r) => ({ _id: r.id ?? r.slug, ...r })));
  }
  console.log(`${name}: ${before ? "already there" : "added"}, ${await table.countDocuments()} in the database`);
}
await client.close();
