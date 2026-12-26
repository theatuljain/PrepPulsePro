import { solveReport } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { findQuestion } from "@/lib/questions";
import { reportReasons } from "@/lib/report-reasons";
import { readDb } from "@/lib/store";
import { formatIst } from "@/lib/time";

export default async function QuestionReports() {
  await requireAdmin();
  const { reports = [] } = await readDb();
  const questions = Object.values(Object.groupBy(reports, (r) => r.questionId))
    .flatMap((rows = []) => {
      const latest = rows.toSorted((a, b) => b.lastAt - a.lastAt)[0];
      const question = findQuestion(latest.questionId);
      return question ? [{ question, rows, latest, total: rows.reduce((t, r) => t + r.count, 0) }] : [];
    })
    .toSorted((a, b) => b.total - a.total || b.latest.lastAt - a.latest.lastAt);

  return (
    <>
      <h1 className="text-3xl font-bold">Question reports</h1>
      <p className="mt-1 text-muted">Problems that students reported. The most reported question is first.</p>
      {questions.length === 0 && <p className="mt-6">No question has been reported.</p>}
      <ul className="mt-6 max-w-4xl space-y-5">
        {questions.map(({ question, rows, latest }) => (
          <li key={question.id} className="rounded-lg border border-line p-5">
            <ul className="flex flex-wrap gap-2">
              {rows.map((r) => (
                <li key={r.reason} className="rounded-full bg-[#fdebe8] px-3 py-1 text-sm font-semibold text-[#a92c19]">
                  {reportReasons[r.reason]} ({r.count})
                </li>
              ))}
            </ul>
            <p className="mt-3 text-lg font-semibold whitespace-pre-line">{question.text}</p>
            <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
              {question.options.map((option, i) => (
                <li key={option} className={`py-1 ${i === question.answer ? "font-bold text-[#176b2d]" : ""}`}>
                  {option}
                  {i === question.answer && " (marked correct)"}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-muted">Solution: {question.explanation || "None"}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <p className="text-sm text-muted">
                Question ID {question.id}. Last reported {formatIst(latest.lastAt)} in {latest.test}.
              </p>
              <form action={solveReport}>
                <input type="hidden" name="id" value={question.id} />
                <button className="btn btn-plain">Mark as solved</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
