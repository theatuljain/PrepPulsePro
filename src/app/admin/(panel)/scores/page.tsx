import { AdminHead, Empty, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { latestPractice } from "@/lib/store";
import { findTest } from "@/lib/tests";
import { formatIst } from "@/lib/time";

const LIMIT = 200;

export default async function PracticeScores() {
  await requireAdmin();
  const rows = await latestPractice(LIMIT);
  return (
    <>
      <AdminHead title="Practice scores" text={`The latest ${LIMIT} practice tests. Students type their own name, so two students can have the same one.`} />
      {rows.length === 0 ? (
        <Empty>No student has submitted a practice test yet.</Empty>
      ) : (
        <Table label="Practice scores" heads={["Student", "Test", "Score", "Submitted"]}>
          {rows.map((r) => {
            const found = findTest(r.testId);
            return (
              <tr key={r.id}>
                <th scope="row" className="py-3 font-semibold">{r.name}</th>
                <td>
                  {found ? found.test.title : "Removed test"}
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
