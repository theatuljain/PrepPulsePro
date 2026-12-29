// Prepares the database, and copies data from the older data/db.json file if there is one.
// Safe to run again: rows that are already in the database are left as they are.
import { existsSync, readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db();
await db.collection("attempts").createIndex({ liveId: 1, score: -1 });
await db.collection("practice").createIndex({ testId: 1, score: -1, submittedAt: 1 });
await db.collection("reports").createIndex({ questionId: 1 });

const file = new URL("../data/db.json", import.meta.url);
const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const tables = {
  admin: old.admin ? [{ _id: "admin", ...old.admin }] : [],
  reports: (old.reports ?? []).map((r) => ({ _id: `${r.questionId}:${r.reason}`, ...r })),
};
for (const name of ["live", "attempts", "practice", "affairs"])
  tables[name] = (old[name] ?? []).map((r) => ({ _id: r.id, ...r }));

for (const [name, rows] of Object.entries(tables)) {
  let added = 0;
  for (const row of rows) {
    const done = await db.collection(name).updateOne({ _id: row._id }, { $setOnInsert: row }, { upsert: true });
    added += done.upsertedCount;
  }
  console.log(`${name}: ${added} copied, ${await db.collection(name).countDocuments()} in the database`);
}
await client.close();
