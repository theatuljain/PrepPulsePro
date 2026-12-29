import Link from "next/link";
import { AdminHead, Empty, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { latestPractice } from "@/lib/store";
import { findTest } from "@/lib/tests";
import { formatIst } from "@/lib/time";

const LIMIT = 200;

export default async function PracticeScores() {
  await requireAdmin();
  const [rows, { exams }] = await Promise.all([latestPractice(LIMIT), loadCatalog()]);
  return (
    <>
      <AdminHead title="Practice scores" text={`The latest ${LIMIT} practice tests. A name with a link has an account. Other visitors typed their own name.`} />
      {rows.length === 0 ? (
        <Empty>No student has submitted a practice test yet.</Empty>
      ) : (
        <Table label="Practice scores" heads={["Student", "Test", "Score", "Submitted"]}>
          {rows.map((r) => {
            const found = findTest(exams, r.testId);
            return (
              <tr key={r.id}>
                <th scope="row" className="py-3 font-semibold">{r.studentId ? <Link href={`/admin/students/${r.studentId}`} className="underline underline-offset-4">{r.name}</Link> : r.name}</th>
                <td>
                  {found ? found.test.title : (r.title ?? "Removed test")}
                  {found && <span className="block text-sm text-muted">{found.exam.name} {found.stage.name}</span>}
                </td>
                <td className="font-bold whitespace-nowrap">{r.score} / {r.max}</td>
                <td className="whitespace-nowrap">{formatIst(r.submittedAt)}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
