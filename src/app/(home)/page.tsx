import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { HeroCard, PracticeCard } from "@/components/hero-card";
import { categoryHref, chooseHref } from "@/lib/catalog";
import { getShown } from "@/lib/catalog-data";
import { findStage, fullQuestions, markText, SECTIONAL, testCount, type Catalog } from "@/lib/exams";
import { liveItems } from "@/lib/live-items";
import { currentTime } from "@/lib/time";

/** SSC CGL Pre, or the first paper of the website when that one is hidden. */
function featured({ exams }: Catalog) {
  const found = findStage(exams, "cgl", "pre") ?? (exams[0] && { exam: exams[0], stage: exams[0].stages[0] });
  if (!found) return null;
  const { exam, stage } = found;
  const questions = fullQuestions(stage);
  return {
    name: `${exam.name} ${stage.name}`,
    marking: stage.negative
      ? `a correct answer gives ${markText(stage.marks)} marks and a wrong answer takes away ${stage.negative.toFixed(2)}`
      : `a correct answer gives ${markText(stage.marks)} marks and a wrong answer takes away nothing`,
    card: {
      title: `${exam.name} ${stage.name} full mock test`,
      questions,
      marks: questions * stage.marks,
      minutes: stage.minutes,
      href: `/test/${exam.slug}.${stage.slug}.full.1`,
    },
  };
}

const steps = [
  ["Choose your exam", "Pick the exam, the stage and the kind of test on one page."],
  ["Take the test", "Answer, skip or mark questions while the clock runs."],
  ["Review your answers", "Open Solutions for every question, or Analysis for your score and rank."],
];

const faqs = [
  [
    "What happens if my internet stops during a test?",
    "Your saved answers stay in your browser. Open the same test again to continue. The clock keeps running unless you pressed Pause first. A live exam cannot be paused.",
  ],
  [
    "Can I take a test on my phone?",
    "Yes. The tests work on a phone. A laptop or computer feels closer to the real exam centre.",
  ],
  [
    "Are these official exam questions?",
    "No. They are practice questions. PrepPulsePro is not connected with SSC, RRB, IBPS or any other exam body.",
  ],
];

const wrap = "mx-auto max-w-7xl px-4 sm:px-8";

export default async function Home() {
  const catalog = await getShown();
  const { categories, exams } = catalog;
  const top = featured(catalog);
  const start = categories.find((c) => c.slug === "ssc") ?? categories[0];
  const questions = [
    [
      "Which exams can I practise now?",
      `${new Intl.ListFormat("en-GB").format(categories.map((c) => c.name))} exams. SSC, banking and railway tests each open in a screen of their own.`,
    ],
    ["Is there negative marking?", `Each test uses the marking of its own exam.${top ? ` For ${top.name}, ${top.marking}.` : ""}`],
    ...faqs,
  ];
  return (
    <>
      <section className={`${wrap} grid items-center gap-8 py-8 sm:py-12 xl:grid-cols-[7fr_5fr] xl:gap-12`}>
        <div>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-5xl">
            Practise on the screen you will see on exam day
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Free mock tests with solutions and a rank. Choose your exam to begin.
          </p>
          <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map(({ slug, name, icon }) => {
              const count = exams.filter((e) => e.category === slug).length;
              return (
                <li key={slug}>
                  <Link
                    href={chooseHref(slug)}
                    className="flex h-full flex-col rounded-2xl border border-line bg-white p-4 transition-colors hover:border-brand"
                  >
                    <CategoryIcon icon={icon} className="size-7 text-pulse-dark" />
                    <span className="mt-3 text-lg font-bold">{name}</span>
                    <span className="text-sm text-muted">
                      {count} {count === 1 ? "exam" : "exams"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        {top && (
          <Suspense fallback={<PracticeCard {...top.card} />}>
            <NextExam practice={top.card} />
          </Suspense>
        )}
      </section>

      {start && <section className="border-y border-line bg-white">
        <div className={`${wrap} py-10`}>
          <h2 className="text-2xl font-bold sm:text-3xl">{start.slug === "ssc" ? "Start an SSC test now" : `Start now: ${start.name}`}</h2>
          <ul className="mt-4 divide-y divide-line">
            {exams.filter((e) => e.category === start.slug).map((e) => {
              const first = e.stages[0];
              const base = `/test/${e.slug}.${first.slug}`;
              return (
                <li key={e.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                  <div>
                    <h3 className="text-lg font-bold">
                      <Link href={`${categoryHref(e.category)}?exam=${e.slug}`} className="underline-offset-4 hover:underline">
                        {e.name}
                      </Link>
                    </h3>
                    <p className="text-muted">
                      {testCount(e)} tests. {e.eligibility}.
                    </p>
                  </div>
                  <div className="flex w-full gap-2.5 sm:w-auto">
                    <Link
                      href={`${base}.sectional.${first.subjects[0].key}`}
                      aria-label={`${e.name} ${SECTIONAL.minutes}-minute test`}
                      className="btn btn-plain flex-1 px-4 whitespace-nowrap sm:flex-none"
                    >
                      {SECTIONAL.minutes}-minute test
                    </Link>
                    <Link href={`${base}.full.1`} aria-label={`${e.name} full mock`} className="btn btn-pulse flex-1 px-4 whitespace-nowrap sm:flex-none">
                      Full mock
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>}

      <section className={`${wrap} grid items-center gap-10 py-14 xl:grid-cols-2`}>
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">From first question to full review</h2>
          <ol className="mt-7 space-y-6">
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
          src="/images/ssc-exam-screen.png"
          alt="The SSC exam screen, with a question, a timer and the question panel"
          width={1920}
          height={1140}
          sizes="(min-width: 1280px) 520px, 100vw"
          className="h-auto w-full rounded-xl border border-line shadow-[0_24px_48px_-24px_rgb(15_61_62/0.4)]"
        />
      </section>

      <section id="questions" className="scroll-mt-20 border-t border-line">
        <div className={`${wrap} grid gap-6 py-14 xl:grid-cols-[1fr_2fr]`}>
          <h2 className="text-2xl font-bold sm:text-3xl">Common questions</h2>
          <div className="divide-y divide-line border-y border-line">
            {questions.map(([question, answer]) => (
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

async function NextExam({ practice }: { practice: React.ComponentProps<typeof PracticeCard> }) {
  await connection();
  return <HeroCard live={await liveItems()} now={currentTime()} practice={practice} />;
}
