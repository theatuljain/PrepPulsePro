import Form from "next/form";
import Link from "next/link";
import { AdminHead, Empty, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { tables } from "@/lib/store";
import { formatIst } from "@/lib/time";

const SIZE = 50;

export default async function Students({ searchParams }: PageProps<"/admin/students">) {
  await requireAdmin();
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 80) : "";
  const page = Math.max(Math.trunc(Number(query.page)) || 1, 1);
  const contains = (text: string) => ({ $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });
  const digits = search.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const filter = search
    ? { $or: [{ name: contains(search) }, { email: contains(search) }, ...(digits.length > 3 ? [{ phone: contains(digits) }] : [])] }
    : {};
  const [rows, count, { exams }] = await Promise.all([
    tables.students().find(filter).sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).toArray(),
    tables.students().countDocuments(filter),
    loadCatalog(),
  ]);
  const tests = await tables.records()
    .aggregate<{ _id: string; n: number }>([{ $match: { studentId: { $in: rows.map((r) => r.id) } } }, { $group: { _id: "$studentId", n: { $sum: 1 } } }])
    .toArray();
  const taken = new Map(tests.map((t) => [t._id, t.n]));
  const pageLink = (n: number) => `/admin/students?${new URLSearchParams({ ...(search && { q: search }), page: `${n}` })}`;
  return (
    <>
      <AdminHead title="Students" text="Everyone who logged in with Google. Open a student to see the tests or to block the account." />
      <Form action="/admin/students" className="mb-5 flex max-w-xl gap-3">
        <input key={search} type="search" name="q" defaultValue={search} aria-label="Search students" placeholder="Name, mobile number or email" className="field mt-0!" />
        <button className="btn btn-primary">Search</button>
      </Form>
      {rows.length === 0 ? <Empty>{search ? "No student matches this search." : "No student has logged in yet."}</Empty> : (
        <>
          <p className="mb-3 text-muted">{count} {count === 1 ? "student" : "students"}{search && ` for “${search}”`}</p>
          <Table label="Students" heads={["Student", "Mobile", "Exam", "Tests", "Joined"]}>
            {rows.map((s) => (
              <tr key={s.id}>
                <th scope="row" className="py-3 font-semibold">
                  <Link href={`/admin/students/${s.id}`} className="underline underline-offset-4">{s.name}</Link>
                  {s.blocked && <span className="ml-2 rounded-full bg-[#fdebe8] px-2.5 py-0.5 text-sm text-[#a92c19]">Blocked</span>}
                  <span className="block text-sm font-normal text-muted">{s.email}</span>
                </th>
                <td className="whitespace-nowrap">{s.phone ?? "Not added yet"}</td>
                <td>{exams.find((e) => e.slug === s.target)?.name ?? "–"}</td>
                <td className="font-bold">{taken.get(s.id) ?? 0}</td>
                <td className="whitespace-nowrap">{formatIst(s.createdAt)}</td>
              </tr>
            ))}
          </Table>
          {count > SIZE && (
            <nav aria-label="Pages" className="mt-4 flex items-center gap-4">
              {page > 1 && <Link href={pageLink(page - 1)} className="btn btn-plain">Newer</Link>}
              <span>Page {page} of {Math.ceil(count / SIZE)}</span>
              {page * SIZE < count && <Link href={pageLink(page + 1)} className="btn btn-plain">Older</Link>}
            </nav>
          )}
        </>
      )}
    </>
  );
}
