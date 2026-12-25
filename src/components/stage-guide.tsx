import Link from "next/link";
import { Marker, statusLabel, type Status } from "@/components/exam/marker";
import { fullSectionCount, SECTIONAL, subjects, type Stage } from "@/lib/exams";
import type { SubjectKey } from "@/types";

const topics: Record<SubjectKey, string[]> = {
  reasoning: ["Analogy", "Series", "Coding and decoding", "Blood relations", "Syllogism", "Direction sense", "Ranking", "Venn diagrams"],
  gk: ["History", "Polity", "Geography", "Economy", "General science", "Static GK", "Awards and sports"],
  maths: ["Percentage", "Profit and loss", "Interest", "Ratio", "Time and work", "Speed and distance", "Algebra", "Geometry", "Trigonometry"],
  english: ["Synonyms and antonyms", "Spelling", "Idioms", "One-word substitution", "Error spotting", "Active and passive voice", "Direct and indirect speech"],
  hindi: ["पर्यायवाची", "विलोम", "संधि", "समास", "मुहावरे", "शुद्ध वर्तनी", "उपसर्ग और प्रत्यय"],
};

const h2 = "text-2xl font-bold sm:text-3xl";
const section = "mt-12 border-t border-line pt-10";

/** First step: helps a student decide, and shows what the paper covers. */
export function StartGuide({ stage, path }: { stage: Stage; path: string }) {
  const advice = [
    ["Still learning the syllabus", "Take sectional tests and fix one subject at a time.", "/mock/sectional", "Go to sectional tests"],
    ["Finished most of the syllabus", "Take a full paper and learn to divide your time.", "/mock/full", "Go to full papers"],
    ["Exam is close", "Practise year-wise papers and review every wrong answer.", "/pyq", "Go to year-wise papers"],
  ];
  return (
    <>
      <section className={section}>
        <h2 className={h2}>Not sure where to start?</h2>
        <ul className="mt-5 divide-y divide-line rounded-xl bg-mist px-5 sm:px-6">
          {advice.map(([when, what, to, label]) => (
            <li key={to} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[1fr_1.6fr_13rem] md:items-center">
              <h3 className="text-lg font-bold">{when}</h3>
              <p>{what}</p>
              <Link href={path + to} className="font-semibold text-brand underline underline-offset-4">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={section}>
        <h2 className={h2}>What to revise for {stage.official}</h2>
        <dl className="mt-5 grid gap-x-12 gap-y-7 md:grid-cols-2">
          {stage.subjects.map((key) => (
            <div key={key}>
              <dt className="text-lg font-bold">{subjects[key]}</dt>
              <dd className="mt-1 leading-relaxed text-muted">{topics[key].join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

/** Second step: compares the two kinds of mock test. */
export function MockGuide({ stage }: { stage: Stage }) {
  const full = fullSectionCount(stage) * stage.subjects.length;
  const count = stage.subjects.length;
  const rows = [
    ["Subjects", "One, chosen by you", count === 1 ? "The only subject in this paper" : `All ${count} together`],
    ["Questions", SECTIONAL.questions, full],
    ["Time", `${SECTIONAL.minutes} minutes`, `${stage.minutes} minutes`],
    ["Marks", SECTIONAL.questions * stage.marks, full * stage.marks],
    ["Best for", "Finding weak topics and building speed", "Exam practice and dividing your time"],
  ];
  return (
    <section className={section}>
      <h2 className={h2}>Compare the two</h2>
      <div className="mt-5 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[32rem] table-fixed text-left">
          <thead className="bg-[#eaf0ff]">
            <tr>
              <td className="w-1/5 px-5 py-3" />
              <th className="px-5 py-3">Sectional</th>
              <th className="px-5 py-3">Full paper</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, a, b]) => (
              <tr key={label} className="border-t border-line">
                <th className="px-5 py-3">{label}</th>
                <td className="px-5 py-3">{a}</td>
                <td className="px-5 py-3">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const states: Status[] = ["answered", "skipped", "marked", "answered-marked", "unseen"];

/** Last step: what to know just before opening a test. */
export function TestGuide({ stage, showSubjects }: { stage: Stage; showSubjects: boolean }) {
  const each = fullSectionCount(stage);
  return (
    <>
      {showSubjects && (
        <section className={section}>
          <h2 className={h2}>What is in each paper</h2>
          <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
            {stage.subjects.map((key) => (
              <li key={key} className="flex justify-between gap-4 border-b border-line py-3">
                <span className="font-medium">{subjects[key]}</span>
                <span className="shrink-0 text-muted tabular-nums">
                  {each} questions, {each * stage.marks} marks
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={`${section} grid gap-x-12 gap-y-10 md:grid-cols-2`}>
        <div>
          <h2 className={h2}>Before you start</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-lg leading-relaxed marker:text-pulse">
            <li>
              A correct answer gives {stage.marks} {stage.marks === 1 ? "mark" : "marks"}.{" "}
              {stage.negative
                ? `A wrong answer takes away ${stage.negative}.`
                : "Wrong answers do not lose marks."}
            </li>
            <li>The clock does not stop once the test begins.</li>
            <li>Press Save and next to keep an answer.</li>
            <li>The test is submitted by itself when the time ends.</li>
            <li>You get your score and all solutions right after submitting.</li>
          </ul>
        </div>
        <div>
          <h2 className={h2}>Colours in the question panel</h2>
          <ul className="mt-4 space-y-3 text-lg">
            {states.map((s) => (
              <li key={s} className="flex items-center gap-4">
                <Marker status={s} className="size-8" />
                {statusLabel[s]}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
