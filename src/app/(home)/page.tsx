import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { HeroCard, PracticeCard } from "@/components/hero-card";
import { categories, chooseHref } from "@/lib/catalog";
import { exams, findStage, fullSectionCount, SECTIONAL, testCount } from "@/lib/exams";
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

const steps = [
  ["Choose your exam", "Pick the exam, the stage and the kind of test on one page."],
  ["Take the test", "Answer, skip or mark questions while the clock runs."],
  ["Review your answers", "Open Solutions for every question, or Analysis for your score and rank."],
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
    "Your saved answers stay in your browser. Open the same test again to continue. The clock keeps running unless you pressed Pause first. A live exam cannot be paused.",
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

const wrap = "mx-auto max-w-7xl px-4 sm:px-8";

export default function Home() {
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
            {categories.map((name) => {
              const ready = name === "SSC";
              return (
                <li key={name}>
                  <Link
                    href={chooseHref(name)}
                    className={`flex h-full flex-col rounded-2xl border p-4 transition-colors ${
                      ready ? "border-brand bg-brand text-white hover:bg-brand-dark" : "border-line bg-white hover:border-brand"
                    }`}
                  >
                    <CategoryIcon name={name} className={`size-7 ${ready ? "text-gold" : "text-pulse-dark"}`} />
                    <span className="mt-3 text-lg font-bold">{name}</span>
                    <span className={`text-sm ${ready ? "text-[#d3e3df]" : "text-muted"}`}>
                      {ready ? `${exams.length} exams ready` : "Coming soon"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <Suspense fallback={<PracticeCard {...practice} />}>
          <NextExam />
        </Suspense>
      </section>

      <section className="border-y border-line bg-white">
        <div className={`${wrap} py-10`}>
          <h2 className="text-2xl font-bold sm:text-3xl">Start an SSC test now</h2>
          <ul className="mt-4 divide-y divide-line">
            {exams.map((e) => {
              const first = e.stages[0];
              const base = `/test/${e.slug}.${first.slug}`;
              return (
                <li key={e.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                  <div>
                    <h3 className="text-lg font-bold">
                      <Link href={`/exams/ssc?exam=${e.slug}`} className="underline-offset-4 hover:underline">
                        {e.name}
                      </Link>
                    </h3>
                    <p className="text-muted">
                      {testCount(e)} tests. {e.eligibility}.
                    </p>
                  </div>
                  <div className="flex w-full gap-2.5 sm:w-auto">
                    <Link
                      href={`${base}.sectional.${first.subjects[0]}`}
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
      </section>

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
