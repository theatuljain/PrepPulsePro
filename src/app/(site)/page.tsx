import { CalendarClock, Clock, FileText, Radio, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ExamBrowser } from "@/components/exam-browser";
import { exams } from "@/lib/exams";

const types: { icon: LucideIcon; name: string; text: string; href: string; link: string }[] = [
  {
    icon: Clock,
    name: "Sectional tests",
    text: "Work on one subject at a time. 25 questions in 15 minutes.",
    href: "/ssc",
    link: "Pick a subject",
  },
  {
    icon: FileText,
    name: "Full mock tests",
    text: "All subjects in one paper, with one clock, as on exam day.",
    href: "/ssc",
    link: "Take a full paper",
  },
  {
    icon: CalendarClock,
    name: "Year-wise practice",
    text: "Papers in the style of the 2023, 2024 and 2025 exams.",
    href: "/ssc",
    link: "Choose a year",
  },
  {
    icon: Radio,
    name: "Live exams",
    text: "Everyone takes the same paper at a fixed time and gets a rank.",
    href: "/live",
    link: "See the schedule",
  },
];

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

export default function Home() {
  return (
    <>
      <section className="overflow-hidden bg-[#eaf0ff]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.25fr] lg:py-20">
          <div>
            <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
              Online mock tests for government exams
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#3d4a68]">
              Practise in a real exam environment, with a timer, question panel and negative
              marking. Then check your score and learn from every solution.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/ssc" className="btn btn-primary">
                Start an SSC mock test
              </Link>
              <Link href="#exams" className="btn btn-plain">
                View all exams
              </Link>
            </div>
          </div>
          <Image
            src="/images/exam-screen.png"
            alt="The PrepPulsePro exam screen, with a question, a timer and the question panel"
            width={1920}
            height={1140}
            priority
            sizes="(min-width: 1024px) 620px, 100vw"
            className="h-auto w-full rounded-lg border border-[#b9c6e6] shadow-[0_24px_48px_-20px_rgb(19_32_63/0.45)]"
          />
        </div>
      </section>

      <section id="exams" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">Choose your exam</h2>
        <p className="mt-2 text-lg text-muted">SSC tests are ready now. More exams are on the way.</p>
        <ExamBrowser
          ssc={exams.map((e) => ({
            name: e.name,
            detail: `${e.fullName}. ${e.eligibility}.`,
            href: `/ssc/${e.slug}`,
          }))}
        />
      </section>

      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">Four ways to practise</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {types.map(({ icon: Icon, name, text, href, link }) => (
              <li key={name} className="flex flex-col items-start">
                <Icon aria-hidden className="size-9 text-teal" strokeWidth={1.75} />
                <h3 className="mt-3 text-xl font-bold">{name}</h3>
                <p className="mt-1 mb-3 flex-1 leading-relaxed text-muted">{text}</p>
                <Link href={href} className="font-semibold text-brand underline underline-offset-4">
                  {link}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">From first question to full review</h2>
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
          src="/images/result-screen.png"
          alt="A sample result page with the score, accuracy and marks for each subject"
          width={1410}
          height={1050}
          sizes="(min-width: 1024px) 550px, 100vw"
          className="h-auto w-full rounded-lg border border-line"
        />
      </section>

      <section id="questions" className="scroll-mt-4 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl font-bold sm:text-4xl">Common questions</h2>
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

      <section className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12 sm:px-6">
          <h2 className="max-w-xl text-3xl font-bold text-balance">
            Try one 15-minute test and see where you stand
          </h2>
          <Link href="/ssc/cgl/pre" className="btn bg-white text-brand hover:bg-[#dfe8ff]">
            Start with SSC CGL
          </Link>
        </div>
      </section>
    </>
  );
}
