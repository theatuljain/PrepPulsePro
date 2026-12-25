import { BookOpenCheck, CalendarClock, CircleCheck, Clock, FileText, ListChecks, Target, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SeriesBrowser } from "@/components/catalog";
import { HeroCard, PracticeCard } from "@/components/hero-card";
import { catalog, categories, readyExams, readyTests } from "@/lib/catalog";
import { findStage, fullSectionCount, SECTIONAL, subjects } from "@/lib/exams";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

const { exam, stage } = findStage("cgl", "pre")!;
const questions = fullSectionCount(stage) * stage.subjects.length;
const practice = {
  title: `${exam.name} ${stage.name} full mock test`,
  questions,
  marks: questions * stage.marks,
  minutes: stage.minutes,
  href: "/test/cgl.pre.full.1",
};

const popular = [
  ["SSC CGL", "/ssc/cgl"],
  ["SSC CHSL", "/ssc/chsl"],
  ["SSC GD", "/ssc/gd"],
  ["RRB NTPC", "/exams?q=RRB+NTPC"],
  ["SBI Clerk", "/exams?q=SBI+Clerk"],
];

const stats: { icon: LucideIcon; value: string; label: string }[] = [
  { icon: BookOpenCheck, value: `${readyExams} exams`, label: "SSC, ready to practise" },
  { icon: ListChecks, value: `${readyTests} tests`, label: "Sectional, full and year-wise" },
  { icon: FileText, value: `${Object.keys(subjects).length} subjects`, label: "Hindi and English included" },
  { icon: Clock, value: `${SECTIONAL.minutes} minutes`, label: "For one sectional test" },
];

const resources: { icon: LucideIcon; name: string; text: string; href: string; link: string }[] = [
  {
    icon: Target,
    name: "Full mock tests",
    text: "All subjects in one paper, with one clock and negative marking, as on exam day.",
    href: "/ssc/cgl/pre/mock/full",
    link: "Take a full paper",
  },
  {
    icon: BookOpenCheck,
    name: "Subject-wise practice",
    text: "Work on one weak subject at a time. 25 questions in 15 minutes.",
    href: "/ssc/cgl/pre/mock/sectional",
    link: "Pick a subject",
  },
  {
    icon: CalendarClock,
    name: "Year-wise practice",
    text: "Papers in the style of the 2023, 2024 and 2025 exams.",
    href: "/ssc/cgl/pre/pyq",
    link: "Choose a year",
  },
];

const included = ["Real exam screen", "Live exams with a rank", "Latest exam patterns", "A solution for every question"];

const steps = [
  ["Choose your exam", "Read the pattern, marks and time for each stage."],
  ["Take the test", "Answer, skip or mark questions while the clock runs."],
  ["Review your answers", "See your score, weak subjects and a solution for each question."],
];

const faqs = [
  [
    "Which exams can I practise now?",
    "SSC CGL, CHSL, MTS, CPO and GD are ready. Railways, Banking, UPSC, Teaching, Defence, State and Police exams will be added later.",
  ],
  [
    "Is there negative marking?",
    "Yes. Each test uses the marking of its own exam. For SSC CGL Pre, a correct answer gives 2 marks and a wrong answer takes away 0.50.",
  ],
  [
    "What happens if my internet stops during a test?",
    "Your saved answers stay in your browser. Open the same test again to continue. The clock keeps running, as it does in the exam.",
  ],
  [
    "Can I take a test on my phone?",
    "Yes. The tests work on a phone. A laptop or computer feels closer to the real exam centre.",
  ],
  [
    "Are these official SSC questions?",
    "No. They are practice questions written on the SSC pattern. PrepPulsePro is not connected with the Staff Selection Commission.",
  ],
];

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export default function Home() {
  return (
    <>
      <section className={`${wrap} pt-10 pb-14 sm:pt-16`}>
        <div className="grid items-center gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
          <div>
            <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
              Master every competitive exam with confidence
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Practise for SSC with mock tests on the latest pattern, 15-minute sectional tests and
              live exams with a rank. Railways, Banking, UPSC and State exams are coming next.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/ssc" className="btn btn-pulse">
                Start a free mock test
              </Link>
              <Link href="/exams" className="btn btn-plain">
                Explore all exams
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-muted">Popular</span>
              {popular.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className="flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors hover:border-pulse"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <Suspense fallback={<PracticeCard {...practice} />}>
            <NextExam />
          </Suspense>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:p-5">
              <Icon aria-hidden className="size-8 shrink-0 text-gold-dark" strokeWidth={1.75} />
              <div className="flex flex-col-reverse">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-heading text-xl font-extrabold">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section id="exams" className="scroll-mt-20 border-t border-line">
        <div className={`${wrap} py-14`}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-bold">Popular test series</h2>
            <Link href="/exams" className="font-semibold underline underline-offset-4">
              Browse all exams
            </Link>
          </div>
          <SeriesBrowser items={catalog} categories={categories} />
        </div>
      </section>

      <section className={`${wrap} py-14`}>
        <h2 className="text-3xl font-bold">Free practice for SSC CGL</h2>
        <p className="mt-2 text-lg text-muted">Three ways to prepare, from one subject to a whole paper.</p>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {resources.map(({ icon: Icon, name, text, href, link }) => (
            <li key={name} className="card relative flex flex-col items-start p-6">
              <Icon aria-hidden className="size-9 text-pulse-dark" strokeWidth={1.75} />
              <h3 className="mt-4 text-xl font-bold">{name}</h3>
              <p className="mt-2 mb-5 flex-1 leading-relaxed text-muted">{text}</p>
              <Link href={href} className="font-semibold text-[#a83620] underline underline-offset-4 after:absolute after:inset-0">
                {link}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${wrap} py-6`}>
        <div className="dots grid items-center gap-8 rounded-3xl p-6 text-white sm:p-11 lg:grid-cols-[7fr_5fr]">
          <div>
            <h2 className="text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
              One place for every SSC mock test
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-[#d3e3df]">
              Take sectional tests, full papers and year-wise practice, then see exactly where you
              lost marks.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {included.map((text) => (
                <li key={text} className="flex items-center gap-2.5 font-semibold">
                  <CircleCheck aria-hidden className="size-6 shrink-0 text-gold" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-6 text-center text-ink sm:p-8">
            <p className="font-heading text-4xl font-extrabold">15 minutes</p>
            <p className="mt-2 mb-6 text-muted">
              That is all one sectional test takes. No account or payment is needed.
            </p>
            <Link href="/ssc/cgl/pre/mock/sectional" className="btn btn-pulse w-full">
              Take a short test
            </Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid items-center gap-12 py-14 lg:grid-cols-2`}>
        <div>
          <h2 className="text-3xl font-bold">From first question to full review</h2>
          <ol className="mt-8 space-y-7">
            {steps.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-1 text-lg text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Image
          src="/images/exam-screen.png"
          alt="The PrepPulsePro exam screen, with a question, a timer and the question panel"
          width={1920}
          height={1140}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="h-auto w-full rounded-2xl border border-line shadow-[0_24px_48px_-24px_rgb(15_61_62/0.4)]"
        />
      </section>

      <section id="questions" className="scroll-mt-20 border-t border-line">
        <div className={`${wrap} grid gap-8 py-14 lg:grid-cols-[1fr_2fr]`}>
          <h2 className="text-3xl font-bold">Common questions</h2>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map(([question, answer]) => (
              <details key={question} className="py-1">
                <summary className="cursor-pointer py-3 text-lg font-semibold">{question}</summary>
                <p className="max-w-2xl pb-4 leading-relaxed text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

async function NextExam() {
  await connection();
  return <HeroCard live={await liveItems()} now={currentTime()} practice={practice} />;
}
