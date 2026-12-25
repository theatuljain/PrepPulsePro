import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Attempt, LiveExam } from "@/types";

/**
 * Prototype storage: one JSON file on this computer.
 * Replace with a real database before hosting the site online.
 */
type Db = {
  admin: { username: string; salt: string; hash: string; secret: string } | null;
  live: LiveExam[];
  attempts: Attempt[];
};

const file = path.join(process.cwd(), "data", "db.json");

export async function readDb(): Promise<Db> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as Db;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { admin: null, live: [], attempts: [] };
    }
    throw error;
  }
}

// Shared across bundles so two writes never overlap.
const shared = globalThis as unknown as { dbQueue?: Promise<unknown> };

/** Runs one change at a time and writes the file atomically. */
export function updateDb<T>(change: (db: Db) => T | Promise<T>): Promise<T> {
  const run = (shared.dbQueue ?? Promise.resolve()).then(async () => {
    const db = await readDb();
    const value = await change(db);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(`${file}.tmp`, JSON.stringify(db, null, 2));
    await fs.rename(`${file}.tmp`, file);
    return value;
  });
  shared.dbQueue = run.catch(() => undefined);
  return run;
}
