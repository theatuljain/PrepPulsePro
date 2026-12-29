import { solveReport } from "@/app/admin/actions";
import Link from "next/link";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { QuestionCard } from "@/components/admin/question-card";
import { requireAdmin } from "@/lib/auth";
import { reportReasons } from "@/lib/report-reasons";
import { listReports, tables } from "@/lib/store";
import { formatIst } from "@/lib/time";

export default async function QuestionReports() {
  await requireAdmin();
  const reports = await listReports();
  const ids = [...new Set(reports.map((r) => r.questionId))];
  const bank = new Map((await tables.questions().find({ _id: { $in: ids } }).toArray()).map((q) => [q.id, q]));
  const questions = Object.values(Object.groupBy(reports, (r) => r.questionId))
    .flatMap((rows = []) => {
      const latest = rows.toSorted((a, b) => b.lastAt - a.lastAt)[0];
      const question = bank.get(latest.questionId);
      return question ? [{ question, rows, latest, total: rows.reduce((t, r) => t + r.count, 0) }] : [];
    })
    .toSorted((a, b) => b.total - a.total || b.latest.lastAt - a.latest.lastAt);

  return (
    <>
      <AdminHead title="Question reports" text="Problems that students reported. The most reported question is first." />
      {questions.length === 0 && <Empty>No question has been reported.</Empty>}
      <ul className="space-y-5">
        {questions.map(({ question, rows, latest }) => (
          <li key={question.id} className="panel p-5">
            <ul className="flex flex-wrap gap-2">
              {rows.map((r) => (
                <li key={r.reason} className="rounded-full bg-[#fdebe8] px-3 py-1 text-sm font-semibold text-[#a92c19]">
                  {reportReasons[r.reason]} ({r.count})
                </li>
              ))}
            </ul>
            <div className="mt-3"><QuestionCard q={question} /></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-sm text-muted">
                Question ID {question.id}. Last reported {formatIst(latest.lastAt)} in {latest.test}.
              </p>
              <div className="flex gap-2.5">
                <Link href={`/admin/questions/${question.id}`} className="btn btn-plain">Edit question</Link>
                <form action={solveReport}>
                  <input type="hidden" name="id" value={question.id} />
                  <button className="btn btn-plain">Mark as solved</button>
                </form>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
