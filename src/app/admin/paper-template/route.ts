import { currentAdmin } from "@/lib/auth";
import { paperTemplate } from "@/lib/paper-sheet";
import { tables } from "@/lib/store";

/** An empty sheet with the right columns and the current subjects. */
export async function GET() {
  if (!(await currentAdmin())) return new Response("Log in first.", { status: 401 });
  const subjects = await tables.subjects().find().sort({ order: 1 }).toArray();
  return new Response(new Uint8Array(paperTemplate(subjects.map((s) => s.name))), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="question-paper-template.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
