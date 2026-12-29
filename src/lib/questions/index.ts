import "server-only";
import type { Question, SubjectKey } from "@/types";
import { english } from "./english";
import { gk } from "./gk";
import { hindi } from "./hindi";
import { maths } from "./maths";
import { reasoning } from "./reasoning";

export type Row = [
  text: string,
  correct: string,
  wrong1: string,
  wrong2: string,
  wrong3: string,
  explanation: string,
];

export type BankQuestion = Question & { answer: number; explanation: string };

/** Fixed shuffle, so an option keeps its position between start and grading. */
function placeOptions(id: string, options: string[]) {
  let seed = 7;
  for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const out = [...options];
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function build(key: SubjectKey, rows: Row[]): BankQuestion[] {
  return rows.map(([text, correct, a, b, c, explanation], i) => {
    const id = `${key}-${i + 1}`;
    const options = placeOptions(id, [correct, a, b, c]);
    return { id, text, options, answer: options.indexOf(correct), explanation };
  });
}

const bank: Record<SubjectKey, BankQuestion[]> = {
  reasoning: build("reasoning", reasoning),
  gk: build("gk", gk),
  maths: build("maths", maths),
  english: build("english", english),
  hindi: build("hindi", hindi),
};

/** All questions of a subject, with answers. Only for the admin. */
export const bankOf = (key: SubjectKey) => bank[key];

export const findQuestion = (id: string) =>
  Object.values(bank).flat().find((q) => q.id === id);

/** Takes `count` questions starting at `offset`, wrapping around the bank. */
export function pick(key: SubjectKey, count: number, offset: number) {
  const all = bank[key];
  return Array.from(
    { length: Math.min(count, all.length) },
    (_, i) => all[(offset + i) % all.length],
  );
}
