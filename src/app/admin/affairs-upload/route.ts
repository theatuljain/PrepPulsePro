import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { removeAffairFile, saveAffairFile } from "@/lib/affairs";
import { currentAdmin } from "@/lib/auth";
import { updateDb } from "@/lib/store";
import { currentTime, isMonth, MAX_PDF_MB, monthName, thisMonth } from "@/lib/time";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** The PDF is the whole request body. Month and title come in the address. */
export async function POST(request: NextRequest) {
  if (!(await currentAdmin())) return fail("You are logged out. Log in again, then upload the file.", 401);
  const query = request.nextUrl.searchParams;
  const month = query.get("month") ?? "";
  if (!isMonth(month)) return fail("Choose a month.");
  if (month > thisMonth()) return fail("This month has not started yet.");
  const title = (query.get("title") ?? "").trim().slice(0, 100) || `${monthName(month)} current affairs`;

  const limit = MAX_PDF_MB * 1024 * 1024;
  const tooBig = `Choose a PDF smaller than ${MAX_PDF_MB} MB.`;
  if (!(Number(request.headers.get("content-length")) <= limit)) return fail(tooBig, 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > limit) return fail(tooBig, 413);
  if (new TextDecoder("latin1").decode(bytes.subarray(0, 5)) !== "%PDF-") return fail("Choose a PDF file.");

  const id = randomUUID();
  try {
    await saveAffairFile(id, bytes);
    await updateDb((db) => {
      (db.affairs ??= []).push({ id, month, title, size: bytes.length, uploadedAt: currentTime() });
    });
  } catch (error) {
    console.error(error);
    await removeAffairFile(id).catch(() => {});
    return fail("The file could not be saved on this server.", 500);
  }
  return Response.json({ done: `${title} is now on the website.` });
}
