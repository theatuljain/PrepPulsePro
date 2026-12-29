import { AdminHead, Table } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { categoryHref, categoryLabel, shownCatalog } from "@/lib/catalog";
import { loadCatalog } from "@/lib/catalog-data";
import { siteUrl } from "@/lib/site";
import { practiceCounts } from "@/lib/store";
import { stageTests } from "@/lib/tests";

export default async function PracticeTests() {
  await requireAdmin();
  const [taken, all] = await Promise.all([practiceCounts(), loadCatalog()]);
  const { categories, exams } = shownCatalog(all);
  return (
    <>
      <AdminHead title="Practice tests" text="Every mock test and previous year style paper on the website, and how often students submitted it." />
      <div className="space-y-8">
        {categories.map(({ slug: category, name: title }) => (
          <section key={category}>
            <h2 className="mb-3 text-xl font-bold">{categoryLabel(title)}</h2>
            <Table label={`${categoryLabel(title)} practice tests`} heads={["Paper", "Sectional", "Full mocks", "Previous year", "Submitted", "Website"]}>
              {exams.filter((e) => e.category === category).flatMap((exam) =>
                exam.stages.map((stage) => {
                  const { sectional, full, pyq } = stageTests(exam, stage);
                  const name = `${exam.name} ${stage.name}`;
                  const prefix = `${exam.slug}.${stage.slug}.`;
                  const total = taken.filter((t) => t._id.startsWith(prefix)).reduce((sum, t) => sum + t.count, 0);
                  return (
                    <tr key={prefix}>
                      <th scope="row" className="py-3 font-semibold">{name}</th>
                      <td>{sectional.length}</td>
                      <td>{full.length}</td>
                      <td>{pyq.reduce((sum, p) => sum + p.full.length + p.sectional.length, 0)}</td>
                      <td className="font-bold">{total}</td>
                      <td>
                        <a href={`${siteUrl}${categoryHref(category)}?exam=${exam.slug}&stage=${stage.slug}`} target="_blank"
                          aria-label={`View ${name} on the website, opens in a new tab`} className="underline underline-offset-4">View</a>
                      </td>
                    </tr>
                  );
                }),
              )}
            </Table>
          </section>
        ))}
      </div>
    </>
  );
}
