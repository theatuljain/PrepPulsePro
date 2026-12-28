import { markText, type Exam, type PatternRow, type Stage } from "@/lib/exams";

/** The real exam's pattern and selection steps. */
export function ExamPattern({ exam, stage }: { exam: Exam; stage: Stage }) {
  return (
    <>
      <Pattern stage={stage} />
      <h2 className="mt-8 text-xl font-bold">How selection works</h2>
      <ol className="mt-3 flex flex-col gap-x-3 gap-y-2 md:flex-row md:flex-wrap md:items-center">
        {exam.selection.map((step, i) => (
          <li key={step} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 font-medium">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <h2 className="mt-8 text-xl font-bold">Posts you can get</h2>
      <p className="mt-2 text-muted">{exam.posts}</p>
      <p className="mt-6 text-muted">
        {exam.category !== "SSC" && stage.patternNote} The pattern can change each year. Confirm it in the latest
        official notice{exam.category === "SSC" && " on ssc.gov.in"}. Our
        practice papers are shorter than the real ones.
      </p>
    </>
  );
}

function Pattern({ stage }: { stage: Stage }) {
  const counted = stage.pattern.filter((r) => !r.qualifying);
  const sum = (key: "questions" | "marks") =>
    counted.reduce((t, r) => t + (Number(r[key]) || 0), 0);
  const hasQualifying = counted.length < stage.pattern.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 bg-ink px-5 py-4 text-white">
        <h3 className="text-xl font-bold">
          {stage.name} <span className="font-medium">({stage.official})</span>
        </h3>
        <p>{stage.duration}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[46%]" />
            <col className="w-[16%]" />
            <col className="w-[20%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead className="bg-mist">
            <tr>
              <th className="px-5 py-3">Subject</th>
              <th className="px-3 py-3 text-center">Questions</th>
              <th className="px-3 py-3 text-center">Marks</th>
              <th className="px-3 py-3 text-center">Time</th>
            </tr>
          </thead>
          <tbody>
            {stage.pattern.map((row, i) => (
              <tr key={row.part} className="border-t border-line">
                <td className="px-5 py-3 font-medium">{row.part}</td>
                <td className="px-3 py-3 text-center tabular-nums">{row.questions}</td>
                <td className="px-3 py-3 text-center tabular-nums">
                  {row.marks}
                  {row.qualifying && (
                    <span className="block text-sm text-muted">Qualifying only</span>
                  )}
                </td>
                {row.time && (
                  <td
                    rowSpan={sharedRows(stage.pattern, i)}
                    className="border-l border-line px-3 py-3 text-center"
                  >
                    {row.time}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          {counted.length > 1 && (
            <tfoot className="border-t-2 border-ink bg-mist font-bold">
              <tr>
                <td className="px-5 py-3">{hasQualifying ? "Total counted for merit" : "Total"}</td>
                <td className="px-3 py-3 text-center tabular-nums">{sum("questions")}</td>
                <td className="px-3 py-3 text-center tabular-nums">{sum("marks")}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <dl className="grid border-t border-line sm:grid-cols-3">
        {[
          ["Correct answer", `+${markText(stage.marks)}`, "text-done"],
          ["Wrong answer", stage.negative ? `−${markText(stage.negative)}` : "No deduction", stage.negative ? "text-skip" : "text-ink"],
          ["Not answered", "0", "text-ink"],
        ].map(([label, value, tone]) => (
          <div key={label} className="flex justify-between gap-3 px-5 py-3 sm:justify-start">
            <dt>{label}</dt>
            <dd className={`font-bold ${tone}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Rows below with no time of their own share this row's time. */
function sharedRows(rows: PatternRow[], start: number) {
  let end = start + 1;
  while (end < rows.length && !rows[end].time) end++;
  return end - start;
}
