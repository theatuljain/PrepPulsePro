import { requireAdmin } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { currentTime, formatIst } from "@/lib/time";

export default async function Results() {
  await requireAdmin();
  const { live, attempts } = await readDb();
  const now = currentTime();
  const withStudents = [...live]
    .sort((a, b) => b.startAt - a.startAt)
    .map((l) => ({
      live: l,
      rows: attempts
        .filter((a) => a.liveId === l.id)
        .sort((a, b) => Number(!!a.late) - Number(!!b.late) || (b.score ?? -1e9) - (a.score ?? -1e9)),
    }))
    .filter((x) => x.rows.length > 0);

  return (
    <>
      <h1 className="text-3xl font-bold">Results</h1>
      {withStudents.length === 0 && (
        <p className="mt-6 text-muted">No student has joined a live exam yet.</p>
      )}
      {withStudents.map(({ live: l, rows }) => (
        <section key={l.id} className="mt-8">
          <h2 className="text-xl font-bold">{l.title}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th className="py-2 pr-4">Rank</th>
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className="border-b border-line tabular-nums">
                    <td className="py-2.5 pr-4">
                      {a.submittedAt && !a.late
                        ? rows.filter((r) => r.submittedAt && !r.late && r.score! > a.score!).length + 1
                        : "None"}
                    </td>
                    <td className="pr-4 font-semibold">{a.name}</td>
                    <td className="pr-4">{a.submittedAt ? `${a.score} / ${a.max}` : ""}</td>
                    <td>
                      {a.submittedAt
                        ? `${formatIst(a.submittedAt)}${a.late ? " (late)" : ""}`
                        : a.deadline > now ? "Writing now" : "Did not submit"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
