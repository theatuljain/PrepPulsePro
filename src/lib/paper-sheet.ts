import "server-only";
import type { Lang } from "@/types";
import { parseMarks } from "./marks";
import { readCsv, readXlsx, writeXlsx, type Cell, type Sheet } from "./xlsx";

/** What the sheet says, before it is saved. Pictures are still the original files. */
export type SheetQuestion = {
  subject: { key: string; name: string };
  topic?: string;
  text: string;
  options: string[];
  hi?: { text: string; options: string[] };
  answer: number;
  explanation: string;
  explanationHi?: string;
  image?: Uint8Array;
  optionImages?: (Uint8Array | null)[];
  solutionImage?: Uint8Array;
};
export type SheetPaper = { questions: SheetQuestion[]; marks?: number; negative?: number };
export type SubjectName = { key: string; names: string[]; name: string };

export const MAX_QUESTIONS = 300;
const letters = ["a", "b", "c", "d", "e"];

/** Column name in our template, then other names that are understood. */
const columns: Record<string, string[]> = {
  q_id: ["id", "sno", "no"],
  subject: ["section"],
  topic: ["chapter"],
  question_en: ["question", "questionenglish"],
  question_hi: ["questionhindi"],
  question_image: ["questionimg"],
  ...Object.fromEntries(
    letters.flatMap((l) => [
      [`option_${l}_en`, [`option${l}`, `option${l}english`, l]],
      [`option_${l}_hi`, [`option${l}hindi`]],
      [`option_${l}_img`, [`option${l}image`]],
    ]),
  ),
  correct_option: ["answer", "correctanswer", "correct"],
  explanation_en: ["explanation", "solution", "solutionen", "solutionenglish"],
  explanation_hi: ["solutionhi", "solutionhindi", "explanationhindi"],
  explanation_image: ["explanationimg", "solutionimage", "solutionimg"],
  positive_marks: ["marks", "positivemarks"],
  negative_marks: ["negative", "negativemarks"],
  image_url: ["imageurl"],
};
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const known = new Map(Object.entries(columns).flatMap(([name, others]) => [squash(name), ...others].map((o) => [o, name])));

const plain = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

function findSubject(typed: string, subjects: SubjectName[]) {
  const want = plain(typed);
  if (!want) return undefined;
  const exact = subjects.find((s) => [s.key, ...s.names].some((n) => plain(n) === want));
  if (exact) return exact;
  // "Reasoning" is enough for "General Intelligence & Reasoning", as long as only one subject fits.
  const near = subjects.filter((s) => s.names.some((n) => ` ${plain(n)} `.includes(` ${want} `) || ` ${want} `.includes(` ${plain(n)} `)));
  return near.length === 1 ? near[0] : undefined;
}

function answerOf(value: string, count: number) {
  const m = /^(?:option\s*)?\(?([a-e1-5])\)?\.?$/i.exec(value.trim());
  if (!m) return -1;
  const i = /\d/.test(m[1]) ? Number(m[1]) - 1 : letters.indexOf(m[1].toLowerCase());
  return i < count ? i : -1;
}

const marksOf = (value: string) => parseMarks(value.replace(/^[−–-]/, ""));

const columnLetter = (i: number): string => (i > 25 ? columnLetter(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));

export type SheetReading = { paper: SheetPaper; problems: string[] };

/** Reads a whole file. With any problem nothing is saved, so the admin corrects the sheet and uploads it again. */
export function readPaperSheet(bytes: Uint8Array, subjects: SubjectName[]): SheetReading {
  const none = (problem: string): SheetReading => ({ paper: { questions: [] }, problems: [problem] });
  const zip = bytes[0] === 0x50 && bytes[1] === 0x4b;
  let sheets: Sheet[];
  try {
    if (!zip && (bytes[0] === 0xd0 || bytes.includes(0))) return none("This is an old Excel file (.xls) or another kind of file. In Excel, choose Save As and pick “Excel Workbook (.xlsx)”.");
    sheets = zip ? readXlsx(bytes) : [readCsv(bytes)];
  } catch {
    return none("The file could not be opened. Save it again in Excel as .xlsx, without a password.");
  }
  if (!zip && [...sheets[0].rows.values()].some((r) => [...r.values()].some((c) => /�|\?{4,}/.test(c.text))))
    return none("The Hindi text in this CSV file is damaged. Upload the Excel file (.xlsx) instead, or save it as “CSV UTF-8”.");

  const problems: string[] = [];
  const questions: SheetQuestion[] = [];
  const marks = new Set<number>();
  const negatives = new Set<number>();
  let found = false;

  for (const sheet of sheets) {
    const [top] = [...sheet.rows.keys()].toSorted((a, b) => a - b);
    const heads = new Map<string, number>();
    for (const [col, cell] of sheet.rows.get(top) ?? []) {
      const name = known.get(squash(cell.text));
      if (name && !heads.has(name)) heads.set(name, col);
    }
    // Other sheets, such as notes, are left alone.
    if (!heads.has("correct_option") || !(heads.has("question_en") || heads.has("question_hi"))) continue;
    found = true;
    const named = new Map([...heads].map(([name, col]) => [col, name]));
    const place = (row: number) => (sheets.length > 1 ? `${sheet.name}, row ${row + 1}` : `Row ${row + 1}`);

    const pictures = new Map<string, Uint8Array>();
    for (const p of sheet.pictures) {
      const name = named.get(p.col);
      const where = `${place(p.row)}, column ${columnLetter(p.col)}`;
      if (!name || !/_(img|image)$/.test(name)) problems.push(`${where}: this picture is not in a picture column. Move it to question_image, option_a_img and so on.`);
      else if (pictures.has(`${p.row}:${name}`)) problems.push(`${where}: two pictures are in one cell. Keep only one.`);
      else pictures.set(`${p.row}:${name}`, p.bytes);
    }

    const rows = [...new Set([...sheet.rows.keys(), ...sheet.pictures.map((p) => p.row)])].filter((r) => r > top).toSorted((a, b) => a - b);
    for (const r of rows) {
      const cells: Map<number, Cell> = sheet.rows.get(r) ?? new Map();
      const get = (name: string) => cells.get(heads.get(name) ?? -1)?.text ?? "";
      const picture = (name: string) => pictures.get(`${r}:${name}`);
      if (/^example/i.test(get("q_id"))) continue;
      const bad = (text: string) => problems.push(`${place(r)}: ${text}`);
      const en = get("question_en");
      const hi = get("question_hi");
      const filled = [...named].some(([col, name]) => !["q_id", "subject", "topic", "positive_marks", "negative_marks"].includes(name) && cells.has(col));
      if (!filled && ![...named.values()].some((name) => picture(name))) continue;
      for (const [col, name] of named) {
        const problem = cells.get(col)?.problem;
        if (problem && name !== "q_id" && name !== "image_url") bad(`${name}: ${problem}`);
      }

      const image = picture("question_image");
      if (!en && !hi && !image) bad("the question is empty.");
      const last = letters.findLastIndex((l) => get(`option_${l}_en`) || get(`option_${l}_hi`) || picture(`option_${l}_img`));
      const list = letters.slice(0, Math.max(last + 1, 4));
      const optionImages = list.map((l) => picture(`option_${l}_img`) ?? null);
      const read = (l: string, lang: Lang) => get(`option_${l}_${lang}`) || get(`option_${l}_${lang === "en" ? "hi" : "en"}`);
      list.forEach((l, i) => {
        if (!read(l, "en") && !optionImages[i]) bad(`option ${l.toUpperCase()} is empty.`);
      });
      const answer = answerOf(get("correct_option"), list.length);
      if (answer < 0) bad(get("correct_option") ? `“${get("correct_option").slice(0, 20)}” is not a correct option. Write A, B, C or D.` : "the correct option is empty.");
      const subject = findSubject(get("subject"), subjects);
      if (!subject) {
        const names = subjects.map((s) => s.name).join(", ");
        bad(get("subject") ? `the subject “${get("subject").slice(0, 60)}” is not in your list. Use one of these, or add it under Subjects: ${names}.` : `the subject is empty. Write one of these: ${names}.`);
      }
      if (get("image_url") && !image && !optionImages.some(Boolean) && !picture("explanation_image"))
        bad(`the sheet names the picture “${get("image_url").slice(0, 60)}”, but the picture itself is not in this row. Insert it in the picture column, or empty the image_url cell.`);
      for (const [name, set] of [["positive_marks", marks], ["negative_marks", negatives]] as const) {
        const typed = get(name);
        if (!typed) continue;
        const n = marksOf(typed);
        if (!(n >= 0 && n <= 100)) bad(`${name}: “${typed.slice(0, 20)}” is not a number.`);
        else set.add(n);
      }

      questions.push({
        subject: { key: subject?.key ?? "", name: subject?.name ?? "" },
        topic: get("topic").slice(0, 120) || undefined,
        text: en || hi,
        options: list.map((l) => read(l, "en")),
        hi: en && hi ? { text: hi, options: list.map((l) => read(l, "hi")) } : undefined,
        answer,
        explanation: get("explanation_en") || get("explanation_hi"),
        explanationHi: (get("explanation_en") && get("explanation_hi")) || undefined,
        image,
        optionImages: optionImages.some(Boolean) ? optionImages : undefined,
        solutionImage: picture("explanation_image"),
      });
    }
  }

  if (!found) return none("The columns were not found. The first row must have the names question_en, option_a_en, correct_option and so on. Download the template to see them.");
  if (questions.length === 0) problems.push("There are no questions below the first row.");
  if (questions.length > MAX_QUESTIONS) problems.push(`One paper can have up to ${MAX_QUESTIONS} questions. This sheet has ${questions.length}.`);
  if (marks.size > 1) problems.push(`All questions of one paper must have the same positive marks. The sheet has ${[...marks].join(", ")}.`);
  if (negatives.size > 1) problems.push(`All questions of one paper must have the same negative marks. The sheet has ${[...negatives].join(", ")}.`);
  return { paper: { questions, marks: [...marks][0], negative: [...negatives][0] }, problems };
}

/** An empty sheet with the right columns, two examples and a page of help. */
export function paperTemplate(subjects: string[]) {
  const heads = [
    "q_id", "subject", "topic", "question_en", "question_hi", "question_image",
    ...["a", "b", "c", "d"].flatMap((l) => [`option_${l}_en`, `option_${l}_hi`, `option_${l}_img`]),
    "correct_option", "explanation_en", "explanation_hi", "explanation_image", "positive_marks", "negative_marks",
  ];
  const row = (values: Record<string, string>) => heads.map((h) => values[h] ?? "");
  const subject = subjects[0] ?? "Quantitative Aptitude";
  return writeXlsx([
    {
      name: "Questions",
      widths: heads.map((h) => (/^(question|explanation)_(en|hi)$/.test(h) ? 42 : h === "subject" ? 26 : 17)),
      rows: [
        heads,
        row({
          q_id: "example 1", subject, topic: "Percentage", question_en: "What is 15% of 200?", question_hi: "200 का 15% कितना है?",
          option_a_en: "20", option_b_en: "25", option_c_en: "30", option_d_en: "35", correct_option: "C",
          explanation_en: "200 × 15/100 = 30", explanation_hi: "200 × 15/100 = 30", positive_marks: "2", negative_marks: "0.5",
        }),
        row({
          q_id: "example 2", subject, topic: "Simplification", question_en: "Which of these is an even number?", question_hi: "इनमें से सम संख्या कौन सी है?",
          option_a_en: "Seven", option_a_hi: "सात", option_b_en: "Eight", option_b_hi: "आठ", option_c_en: "Nine", option_c_hi: "नौ", option_d_en: "Eleven", option_d_hi: "ग्यारह",
          correct_option: "B", explanation_en: "Eight can be divided by 2.", explanation_hi: "आठ 2 से विभाजित होता है।", positive_marks: "2", negative_marks: "0.5",
        }),
      ],
    },
    {
      name: "How to fill",
      widths: [24, 90],
      rows: [
        ["Column", "What to write"],
        ["q_id", "1, 2, 3 and so on. Rows that start with the word example are skipped."],
        ["subject", `One of: ${subjects.join(", ")}`],
        ["topic", "Can be left empty."],
        ["question_en, question_hi", "The question in English and in Hindi. One of the two is enough."],
        ["option_a_en, option_a_hi", "The option in English and in Hindi. For numbers, fill only the English column."],
        ["question_image", "Insert the picture here, inside the cell. Leave it empty when there is no picture."],
        ["option_a_img and so on", "The picture of that option. The option text can then stay empty."],
        ["option_e_en", "Add the columns option_e_en, option_e_hi and option_e_img when questions have five options."],
        ["correct_option", "A, B, C, D or E"],
        ["explanation_en, _hi, _image", "The solution. Students see it after they submit the test."],
        ["positive_marks", "The same number in every row, such as 2."],
        ["negative_marks", "The same number in every row, such as 0.5. Write 0 for no negative marking."],
      ],
    },
  ]);
}
