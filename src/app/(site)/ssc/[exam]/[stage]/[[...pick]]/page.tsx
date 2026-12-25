import {
  BookOpen,
  Brain,
  Calculator,
  CalendarClock,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  Languages,
  PencilLine,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { MockGuide, StartGuide, TestGuide } from "@/components/stage-guide";
import {
  exams,
  findStage,
  fullSectionCount,
  pyqYears,
  SECTIONAL,
  sectionalSubjects,
  subjects,
} from "@/lib/exams";
import type { SubjectKey } from "@/types";

// These pages load as a whole, so the instant navigation check is not needed.
export const instant = false;

type Props = PageProps<"/ssc/[exam]/[stage]/[[...pick]]">;

/** One question per page: type of practice, then kind of mock, then the test. */
const views = {
  "": { title: "What do you want to practise?", label: "" },
  mock: { title: "Which mock test do you want?", label: "Mock tests" },
  "mock/sectional": { title: "Choose a subject", label: "Sectional" },
  "mock/full": { title: "Choose a full paper", label: "Full paper" },
  pyq: { title: "Choose a year", label: "Previous year" },
} as const;
type View = keyof typeof views;

const icons: Record<SubjectKey, LucideIcon> = {
  reasoning: Brain,
  gk: Globe,
  maths: Calculator,
  english: BookOpen,
  hindi: Languages,
};

export const generateStaticParams = () =>
  exams.flatMap((e) =>
    e.stages.flatMap((s) =>
      Object.keys(views).map((v) => ({
        exam: e.slug,
        stage: s.slug,
        pick: v ? v.split("/") : [],
      })),
    ),
  );

async function resolve(params: Props["params"]) {
  const { exam, stage, pick } = await params;
  const view = (pick ?? []).join("/");
  const found = findStage(exam, stage);
  return found && Object.hasOwn(views, view) ? { ...found, view: view as View } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return { title: "Not found" };
  return { title: `${r.exam.name} ${r.stage.name} ${views[r.view].label || "tests"}` };
}

export default async function StagePage({ params }: Props) {
  const r = await resolve(params);
  if (!r) notFound();
  const { exam, stage, view } = r;
  const name = `${exam.name} ${stage.name}`;
  const path = `/ssc/${exam.slug}/${stage.slug}`;
  const test = `/test/${exam.slug}.${stage.slug}`;
  const fullCount = fullSectionCount(stage) * stage.subjects.length;
  const full = { questions: fullCount, marks: fullCount * stage.marks, minutes: stage.minutes };
  const sectional = {
    questions: SECTIONAL.questions,
    marks: SECTIONAL.questions * stage.marks,
    minutes: SECTIONAL.minutes,
  };

  const crumbs: [string, string][] = [
    ["Home", "/"],
    ["SSC exams", "/ssc"],
    [exam.name, `/ssc/${exam.slug}`],
  ];
  if (view) crumbs.push([stage.name, path]);
  if (view.startsWith("mock/")) crumbs.push(["Mock tests", `${path}/mock`]);

  return (
    <>
      <PageHead
        crumbs={crumbs}
        current={views[view].label || stage.name}
        title={views[view].title}
        text={`${name}, ${stage.official}`}
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {view === "" && (
          <ul className="grid gap-5 md:grid-cols-2">
            <Choice
              icon={PencilLine}
              tone="bg-brand"
              title="Mock tests"
              text="Practise one subject, or take a full paper with all subjects."
              href={`${path}/mock`}
            />
            <Choice
              icon={CalendarClock}
              tone="bg-teal"
              title="Previous year questions"
              text="Practise in the style of the 2023, 2024 and 2025 papers."
              href={`${path}/pyq`}
            />
          </ul>
        )}
        {view === "mock" && (
          <ul className="grid gap-5 md:grid-cols-2">
            <Choice
              icon={Clock}
              tone="bg-brand"
              title="Sectional"
              text={`One subject at a time. ${sectional.questions} questions in ${sectional.minutes} minutes.`}
              href={`${path}/mock/sectional`}
            />
            <Choice
              icon={FileText}
              tone="bg-pulse-dark"
              title="Full paper"
              text={`All subjects together, as on exam day. ${full.questions} questions in ${full.minutes} minutes.`}
              href={`${path}/mock/full`}
            />
          </ul>
        )}
        {view === "mock/sectional" && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sectionalSubjects(stage).map((key) => (
              <TestCard
                key={key}
                icon={icons[key]}
                title={subjects[key]}
                note={stage.subjects.includes(key) ? undefined : "Extra practice. Not part of this paper."}
                facts={sectional}
                href={`${test}.sectional.${key}`}
              />
            ))}
          </ul>
        )}
        {view === "mock/full" && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2].map((n) => (
              <TestCard
                key={n}
                icon={FileText}
                title={`Full mock test ${n}`}
                note={stage.subjects.map((s) => subjects[s]).join(", ")}
                facts={full}
                href={`${test}.full.${n}`}
              />
            ))}
          </ul>
        )}
        {view === "pyq" && (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pyqYears.map((y) => (
                <TestCard
                  key={y}
                  icon={CalendarClock}
                  title={`${name} ${y}`}
                  facts={full}
                  href={`${test}.pyq.${y}`}
                />
              ))}
            </ul>
            <p className="mt-6 text-muted">
              These are sample questions in the style of each year. They are not the official SSC
              questions.
            </p>
          </>
        )}
        {view === "" && <StartGuide stage={stage} path={path} />}
        {view === "mock" && <MockGuide stage={stage} />}
        {(view === "pyq" || view.startsWith("mock/")) && (
          <TestGuide stage={stage} showSubjects={view !== "mock/sectional"} />
        )}
      </div>
    </>
  );
}

function Choice({
  icon: Icon,
  tone,
  title,
  text,
  href,
}: {
  icon: LucideIcon;
  tone: string;
  title: string;
  text: string;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex h-full items-center gap-5 rounded-xl border-2 border-line p-6 transition-colors hover:border-brand hover:bg-[#f5f8ff] sm:p-8"
      >
        <span className={`flex size-16 shrink-0 items-center justify-center rounded-xl text-white ${tone}`}>
          <Icon aria-hidden className="size-8" strokeWidth={1.75} />
        </span>
        <span className="flex-1">
          <span className="block text-2xl font-bold">{title}</span>
          <span className="mt-1 block text-lg leading-snug text-muted">{text}</span>
        </span>
        <ChevronRight aria-hidden className="size-7 shrink-0 text-brand" />
      </Link>
    </li>
  );
}

function TestCard({
  icon: Icon,
  title,
  note,
  facts,
  href,
}: {
  icon: LucideIcon;
  title: string;
  note?: string;
  facts: { questions: number; marks: number; minutes: number };
  href: string;
}) {
  return (
    <li className="flex flex-col rounded-xl border border-line p-5">
      <Icon aria-hidden className="size-8 text-teal" strokeWidth={1.75} />
      <h2 className="mt-3 text-xl leading-tight font-bold">{title}</h2>
      <p className="mt-1 flex-1 text-muted">{note}</p>
      <dl className="my-5 grid grid-cols-3 rounded-lg bg-mist py-3 text-center">
        {[
          ["Questions", facts.questions],
          ["Marks", facts.marks],
          ["Minutes", facts.minutes],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Link href={href} aria-label={`Start ${title}`} className="btn btn-primary w-full">
        Start test
      </Link>
    </li>
  );
}
