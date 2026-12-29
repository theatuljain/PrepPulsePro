import { currentStudent } from "@/lib/student";
import { applyChanges } from "@/lib/student-lists";

/** Receives what the student saved or finished in this browser. */
export async function POST(request: Request) {
  // Another website cannot send JSON here without asking first.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
  const student = await currentStudent();
  if (!student) return new Response(null, { status: 401 });
  const body = (await request.json().catch(() => null)) as { student?: string; changes?: unknown } | null;
  // The browser says whose changes these are, so they never reach a student who logged in since.
  if (body?.student !== student.id || !Array.isArray(body.changes) || body.changes.length > 50) return new Response(null, { status: 409 });
  return Response.json({ rev: await applyChanges(student, body.changes) });
}
