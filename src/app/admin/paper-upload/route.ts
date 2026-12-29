import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { paperDetails } from "@/lib/paper-form";
import { readPaperSheet } from "@/lib/paper-sheet";
import { savePicture } from "@/lib/pictures";
import { tables } from "@/lib/store";
import { currentTime } from "@/lib/time";
import type { BankQuestion, Picture } from "@/types";

export type UploadAnswer = { id?: string; error?: string; problems?: string[] };

const answer = (body: UploadAnswer, status = 400) => Response.json(body, { status });
const LIMIT = 4 * 1024 * 1024;
const tooBig = "Choose a file smaller than 4 MB. In Excel, Compress Pictures makes it smaller, or split the paper into two sheets.";

/** The sheet is the whole request body. The details of the paper come in the address. A new paper stays a draft until it is published. */
export async function POST(request: NextRequest) {
  if (!(await currentAdmin())) return answer({ error: "You are logged out. Log in again, then upload the file." }, 401);
  const query = request.nextUrl.searchParams;
  const [examSlug, stageSlug] = (query.get("paper") ?? "").split(".");
  const stage = (await tables.exams().findOne({ _id: examSlug }))?.stages.find((s) => s.slug === stageSlug);
  if (!stage) return answer({ error: "Choose an exam." });
  const details = paperDetails((name) => query.get(name) ?? "");
  if ("error" in details) return answer(details);

  if (!(Number(request.headers.get("content-length")) <= LIMIT)) return answer({ error: tooBig }, 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > LIMIT) return answer({ error: tooBig }, 413);

  const own = new Map(stage.subjects.map((s) => [s.key, s.name]));
  const subjects = (await tables.subjects().find().sort({ order: 1 }).toArray()).map((s) => {
    const name = own.get(s.slug) ?? s.name;
    return { key: s.slug, name, names: [...new Set([name, s.name])] };
  });
  const { paper, problems } = readPaperSheet(bytes, subjects);
  if (problems.length) return answer({ problems });

  const id = randomBytes(4).toString("hex");
  try {
    // A few at a time, so that a sheet with many pictures does not fill the memory.
    const jobs: { where: string; bytes: Uint8Array; keep: (p: Picture) => void }[] = [];
    const questions = paper.questions.map(({ subject, image, optionImages, solutionImage, ...q }, i): BankQuestion => {
      const row: BankQuestion = { ...q, id: `${subject.key}-${id}q${i + 1}`, subject: subject.key, order: i + 1, paper: id };
      const add = (what: string, file: Uint8Array | null | undefined, keep: (p: Picture) => void) =>
        file && jobs.push({ where: `Question ${i + 1}, ${what}`, bytes: file, keep });
      add("question picture", image, (p) => (row.image = p));
      if (optionImages) {
        const list: (Picture | null)[] = optionImages.map(() => null);
        row.optionImages = list;
        optionImages.forEach((file, n) => add(`picture of option ${"ABCDE"[n]}`, file, (p) => (list[n] = p)));
      }
      add("solution picture", solutionImage, (p) => (row.solutionImage = p));
      return row;
    });
    const broken: string[] = [];
    for (let i = 0; i < jobs.length; i += 6) {
      await Promise.all(
        jobs.slice(i, i + 6).map(async (job) => {
          const saved = await savePicture(id, job.bytes);
          if (saved) job.keep(saved);
          else broken.push(`${job.where}: this picture cannot be shown. Insert it again as PNG or JPG.`);
        }),
      );
    }
    if (broken.length) {
      await tables.images().deleteMany({ paper: id });
      return answer({ problems: broken });
    }
    const sections = [...new Map(paper.questions.map((q) => [q.subject.key, q.subject])).values()];
    const key = new Map(sections.map((s, i) => [s.key, i]));
    // Questions of one subject stay together, also when the sheet mixes them.
    questions.sort((a, b) => key.get(a.subject)! - key.get(b.subject)! || a.order - b.order).forEach((q, i) => (q.order = i + 1));
    await tables.questions().insertMany(questions.map((q) => ({ _id: q.id, ...q })));
    await tables.papers().insertOne({
      _id: id, id, exam: examSlug, stage: stageSlug, ...details,
      marks: paper.marks || stage.marks,
      negative: paper.negative ?? stage.negative,
      sections, count: questions.length, published: false, createdAt: currentTime(),
    });
  } catch (error) {
    console.error(error);
    await Promise.all([tables.images().deleteMany({ paper: id }), tables.questions().deleteMany({ paper: id })]).catch(() => {});
    return answer({ error: "The paper could not be saved. Try again in a minute." }, 500);
  }
  return answer({ id }, 200);
}
