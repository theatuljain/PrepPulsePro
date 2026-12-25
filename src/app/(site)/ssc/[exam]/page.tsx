import { BadgeCheck, ChevronRight, CircleAlert, IdCard, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { exams, findExam, type PatternRow, type Stage } from "@/lib/exams";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

export const generateStaticParams = () => exams.map((e) => ({ exam: e.slug }));

export async function generateMetadata({
  params,
}: PageProps<"/ssc/[exam]">): Promise<Metadata> {
  const exam = findExam((await params).exam);
  return { title: exam ? `${exam.name} guidelines and mock tests` : "Not found" };
}

const guidelines: { icon: LucideIcon; title: string; points: string[] }[] = [
  {
    icon: IdCard,
    title: "Before you leave home",
    points: [
      "Print your admit card and read every instruction on it.",
      "Carry an original photo ID and the photographs your admit card asks for.",
      "Check the reporting time. The gate closes before the exam starts.",
    ],
  },
  {
    icon: BadgeCheck,
    title: "During the exam",
    points: [
      "Read the on-screen instructions before the clock starts.",
      "Save each answer. Mark a question if you want to return to it.",
      "Guess only when you can rule out some options, because wrong answers can cost marks.",
    ],
  },
  {
    icon: CircleAlert,
    title: "Not allowed inside",
    points: [
      "Mobile phones, smart watches, earphones and calculators.",
      "Books, notes or loose paper. Rough sheets are given at the centre.",
      "Talking to other candidates or leaving before you are told to.",
    ],
  },
];

export default async function ExamPage({ params }: PageProps<"/ssc/[exam]">) {
  const exam = findExam((await params).exam);
  if (!exam) notFound();

  return (
    <>
      <PageHead
        crumbs={[["Home", "/"], ["SSC exams", "/ssc"]]}
        current={exam.name}
        title={exam.name}
        text={exam.fullName}
      >
        <ul className="mt-7 grid gap-4 md:grid-cols-2">
          {exam.stages.map((stage) => (
            <li key={stage.slug}>
              <Link
                href={`/ssc/${exam.slug}/${stage.slug}`}
                className="flex h-full items-center gap-4 rounded-2xl border-2 border-transparent bg-white p-6 text-ink transition-colors hover:border-gold"
              >
                <span className="flex-1">
                  <span className="block text-2xl font-bold">Practise {stage.name}</span>
                  <span className="block font-medium text-gold-dark">{stage.official}</span>
                  <span className="mt-2 block text-muted">{stage.summary}</span>
                </span>
                <ChevronRight aria-hidden className="size-7 shrink-0 text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      </PageHead>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="py-12">
          <h2 className="text-3xl font-bold">About the exam</h2>
          <dl className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <dt className="font-bold">Who can apply</dt>
              <dd className="mt-1 text-lg text-muted">
                {exam.eligibility}. Age limits depend on the post.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Posts you can get</dt>
              <dd className="mt-1 text-lg text-muted">{exam.posts}</dd>
            </div>
          </dl>
          <h3 className="mt-8 font-bold">How selection works</h3>
          <ol className="mt-3 flex flex-col gap-x-3 gap-y-2 md:flex-row md:flex-wrap md:items-center">
            {exam.selection.map((step, i) => (
              <li key={step} className="flex items-center gap-3 rounded-lg bg-mist px-4 py-3 font-medium">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-line py-12">
          <h2 className="text-3xl font-bold">Exam pattern</h2>
          <div className="mt-6 space-y-10">
            {exam.stages.map((stage) => (
              <Pattern key={stage.slug} stage={stage} />
            ))}
          </div>
          <p className="mt-6 text-muted">
            SSC can change the pattern each year. Confirm it in the latest notice on ssc.gov.in. Our
            practice papers are shorter than the real ones.
          </p>
        </section>

        <section className="border-t border-line py-12">
          <h2 className="text-3xl font-bold">Exam day guidelines</h2>
          <ul className="mt-6 grid gap-8 md:grid-cols-3">
            {guidelines.map(({ icon: Icon, title, points }) => (
              <li key={title}>
                <Icon aria-hidden className="size-9 text-pulse-dark" strokeWidth={1.75} />
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed marker:text-pulse">
                  {points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </div>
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
          ["Correct answer", `+${stage.marks}`, "text-done"],
          ["Wrong answer", stage.negative ? `−${stage.negative}` : "No deduction", stage.negative ? "text-skip" : "text-ink"],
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
