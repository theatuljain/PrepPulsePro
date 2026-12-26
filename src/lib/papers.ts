import "server-only";
import type { LiveExam, Paper, PaperMeta, Result, SubjectKey } from "@/types";
import {
  exams,
  findStage,
  fullSectionCount,
  pyqYears,
  SECTIONAL,
  sectionalSubjects,
  subjects,
  type Exam,
  type Stage,
} from "./exams";
import { pick, type BankQuestion } from "./questions";

type FullPaper = {
  meta: PaperMeta;
  sections: { key: SubjectKey; name: string; questions: BankQuestion[] }[];
};

function assemble(
  exam: Exam,
  stage: Stage,
  base: Omit<PaperMeta, "exam" | "stage" | "screen" | "sections" | "marks" | "negative">,
  parts: { key: SubjectKey; count: number }[],
  offset: number,
): FullPaper {
  const sections = parts.map(({ key, count }) => ({
    key,
    name: subjects[key],
    questions: pick(key, count, offset),
  }));
  return {
    meta: {
      ...base,
      exam: exam.slug,
      stage: stage.slug,
      screen: exam.screen,
      marks: stage.marks,
      negative: stage.negative,
      sections: sections.map((s) => ({ name: s.name, count: s.questions.length })),
    },
    sections,
  };
}

const fullParts = (stage: Stage) =>
  stage.subjects.map((key) => ({ key, count: fullSectionCount(stage) }));

/** Test ids look like cgl.pre.full.1, cgl.pre.sectional.maths, cgl.pre.pyq.2024 */
export function practicePaper(id: string): FullPaper | null {
  const [examSlug, stageSlug, type, value, extra] = id.split(".");
  const found = findStage(examSlug, stageSlug);
  if (!found || extra !== undefined) return null;
  const { exam, stage } = found;
  const subtitle = `${exam.name} ${stage.name} (${stage.official})`;
  const backHref = `/exams/ssc?exam=${exam.slug}&stage=${stage.slug}`;

  if (type === "full" && (value === "1" || value === "2")) {
    return assemble(
      exam,
      stage,
      { title: `Full mock test ${value}`, subtitle, minutes: stage.minutes, backHref },
      fullParts(stage),
      (Number(value) - 1) * 7,
    );
  }
  if (type === "pyq" && pyqYears.includes(Number(value))) {
    return assemble(
      exam,
      stage,
      {
        title: `${exam.name} ${value} style paper`,
        subtitle,
        minutes: stage.minutes,
        backHref,
        note: `Sample questions in the style of the ${value} exam. They are not the official SSC questions.`,
      },
      fullParts(stage),
      14 + (Number(value) - 2023) * 7,
    );
  }
  if (type === "sectional") {
    const key = sectionalSubjects(stage).find((s) => s === value);
    if (!key) return null;
    return assemble(
      exam,
      stage,
      { title: `${subjects[key]} sectional test`, subtitle, minutes: SECTIONAL.minutes, backHref },
      [{ key, count: SECTIONAL.questions }],
      0,
    );
  }
  return null;
}

export function allPracticeIds() {
  return exams.flatMap((exam) =>
    exam.stages.flatMap((stage) => {
      const base = `${exam.slug}.${stage.slug}`;
      return [
        `${base}.full.1`,
        `${base}.full.2`,
        ...pyqYears.map((y) => `${base}.pyq.${y}`),
        ...sectionalSubjects(stage).map((s) => `${base}.sectional.${s}`),
      ];
    }),
  );
}

export function livePaper(live: LiveExam): FullPaper | null {
  const found = findStage(live.exam, live.stage);
  if (!found) return null;
  const { exam, stage } = found;
  return assemble(
    exam,
    stage,
    {
      title: live.title,
      subtitle: `${exam.name} ${stage.name} (${stage.official})`,
      minutes: live.minutes,
      backHref: "/live",
    },
    fullParts(stage),
    live.set * 7 - 2,
  );
}

/** Removes answers before a paper is sent to the browser. */
export function publicPaper({ meta, sections }: FullPaper): Paper {
  return {
    ...meta,
    paper: sections.map((s) => ({
      ...s,
      questions: s.questions.map(({ id, text, options }) => ({ id, text, options })),
    })),
  };
}

export function grade(
  { meta, sections }: FullPaper,
  answers: Record<string, number>,
  reveal: boolean,
): Result {
  const rows = sections.map((s) => {
    let correct = 0;
    let wrong = 0;
    for (const q of s.questions) {
      const given = answers[q.id];
      if (typeof given !== "number") continue;
      if (given === q.answer) correct++;
      else wrong++;
    }
    return {
      name: s.name,
      total: s.questions.length,
      correct,
      wrong,
      score: correct * meta.marks - wrong * meta.negative,
    };
  });
  const sum = (f: (r: (typeof rows)[number]) => number) =>
    rows.reduce((t, r) => t + f(r), 0);
  const total = sum((r) => r.total);
  const correct = sum((r) => r.correct);
  const wrong = sum((r) => r.wrong);
  return {
    score: sum((r) => r.score),
    max: total * meta.marks,
    correct,
    wrong,
    unattempted: total - correct - wrong,
    sections: rows,
    solutions: reveal
      ? Object.fromEntries(
          sections.flatMap((s) =>
            s.questions.map((q) => [q.id, { answer: q.answer, explanation: q.explanation }]),
          ),
        )
      : null,
  };
}
