import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { currentStudent, extendStudentSession, GUEST, studentInfo } from "@/lib/student";
import { studentLists } from "@/lib/student-lists";
import type { Account } from "@/types";

/** Who is logged in. Each page load asks once, and the lists are sent only when they have changed. */
export async function GET(request: NextRequest) {
  const student = await currentStudent();
  const guestTest = (await cookies()).get(GUEST)?.value;
  let account: Account = { student: null, guestTest };
  if (student) {
    await extendStudentSession(student);
    const same = request.nextUrl.searchParams.get("rev") === String(student.rev);
    account = { student: studentInfo(student), rev: student.rev, lists: same ? undefined : await studentLists(student.id) };
  }
  return Response.json(account, { headers: { "Cache-Control": "private, no-store" } });
}
