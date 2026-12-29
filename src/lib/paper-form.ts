import type { PaperRow } from "@/types";

/** The details of a paper that the admin types, the same when it is uploaded and when it is changed. */
export function paperDetails(get: (name: string) => string): Pick<PaperRow, "title" | "minutes" | "year" | "held"> | { error: string } {
  const title = get("title").trim().slice(0, 100);
  const minutes = Number(get("minutes"));
  const typedYear = get("year").trim();
  const year = get("kind") === "pyq" ? Number(typedYear) : undefined;
  if (!title) return { error: "Enter a name for the paper." };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 300) return { error: "Enter a time between 1 and 300 minutes." };
  if (year !== undefined && !(Number.isInteger(year) && year >= 1990 && year <= new Date().getFullYear())) return { error: "Enter the year of the exam, such as 2025." };
  return { title, minutes, year, held: (year && get("held").trim().slice(0, 60)) || undefined };
}
