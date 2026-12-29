import { AdminHead, Empty, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { listAttempts, listLive } from "@/lib/store";
import { currentTime, formatIst } from "@/lib/time";

export default async function Results() {
  await requireAdmin();
  const [live, attempts] = await Promise.all([listLive(), listAttempts()]);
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
      <AdminHead title="Live results" text="Ranks and scores of every live exam. Late submissions get no rank." />
      {withStudents.length === 0 && <Empty>No student has joined a live exam yet.</Empty>}
      <div className="space-y-8">
        {withStudents.map(({ live: l, rows }) => (
          <section key={l.id}>
            <h2 className="mb-3 text-xl font-bold">{l.title}</h2>
            <Table label={`Results of ${l.title}`} heads={["Rank", "Student", "Score", "Submitted"]}>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td>
                    {a.submittedAt && !a.late
                      ? rows.filter((r) => r.submittedAt && !r.late && r.score! > a.score!).length + 1
                      : "None"}
                  </td>
                  <td className="font-semibold">{a.name}</td>
                  <td className="font-bold">{a.submittedAt ? `${a.score} / ${a.max}` : ""}</td>
                  <td>
                    {a.submittedAt
                      ? `${formatIst(a.submittedAt)}${a.late ? " (late)" : ""}`
                      : a.deadline > now ? "Writing now" : "Did not submit"}
                  </td>
                </tr>
              ))}
            </Table>
          </section>
        ))}
      </div>
    </>
  );
}
