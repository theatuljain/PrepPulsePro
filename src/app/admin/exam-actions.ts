"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { CATALOG } from "@/lib/catalog-data";
import { screens, type PatternRow, type StageRow } from "@/lib/exams";
import { parseMarks } from "@/lib/marks";
import { tables } from "@/lib/store";
import type { ExamScreen } from "@/types";
import type { FormState } from "./actions";

const text = (form: FormData, name: string, max = 200) => String(form.get(name) ?? "").trim().slice(0, max);
const lines = (form: FormData, name: string) =>
  [...new Set(text(form, name, 4000).split("\n").map((l) => l.trim().slice(0, 120)).filter(Boolean))].slice(0, 40);

/** Turns a name into the short id used in addresses. Hindi names get a random one. */
function slugOf(name: string, taken: string[]) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || randomUUID().slice(0, 6);
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const nextOrder = (rows: { order: number }[]) => Math.max(0, ...rows.map((r) => r.order)) + 1;

function done(path: string): never {
  updateTag(CATALOG);
  redirect(path);
}

export async function saveCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = text(form, "slug");
  const values = { name: text(form, "name", 40), about: text(form, "about"), icon: text(form, "icon", 20) };
  if (!values.name) return { error: "Enter a name for the category." };
  const rows = await tables.categories().find().toArray();
  if (rows.some((r) => r.slug !== slug && sameName(r.name, values.name))) return { error: "Another category has this name." };
  if (slug) {
    const { matchedCount } = await tables.categories().updateOne({ _id: slug }, { $set: values });
    if (!matchedCount) return { error: "This category was deleted." };
  } else {
    const id = slugOf(values.name, rows.map((r) => r.slug));
    await tables.categories().insertOne({ _id: id, slug: id, ...values, order: nextOrder(rows) });
  }
  done("/admin/categories");
}

export async function saveSubject(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = text(form, "slug");
  const values = { name: text(form, "name", 80), topics: lines(form, "topics") };
  if (!values.name) return { error: "Enter a name for the subject." };
  const rows = await tables.subjects().find().toArray();
  if (rows.some((r) => r.slug !== slug && sameName(r.name, values.name))) return { error: "Another subject has this name." };
  if (slug) {
    const { matchedCount } = await tables.subjects().updateOne({ _id: slug }, { $set: values });
    if (!matchedCount) return { error: "This subject was deleted." };
  } else {
    const id = slugOf(values.name, rows.map((r) => r.slug));
    await tables.subjects().insertOne({ _id: id, slug: id, ...values, order: nextOrder(rows) });
  }
  done("/admin/subjects");
}

export async function saveExam(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = text(form, "slug");
  const values = {
    name: text(form, "name", 60),
    fullName: text(form, "fullName", 120),
    category: text(form, "category"),
    body: text(form, "body", 120),
    website: text(form, "website", 80).replace(/^https?:\/\//, "").replace(/\/+$/, ""),
    screen: text(form, "screen") as ExamScreen,
    posts: text(form, "posts", 400).replace(/\.+$/, ""),
    eligibility: text(form, "eligibility", 120).replace(/\.+$/, ""),
    selection: lines(form, "selection"),
  };
  if (!values.name || !values.fullName) return { error: "Enter the short name and the full name." };
  if (!values.eligibility || !values.posts || !values.body) return { error: "Enter who holds the exam, the eligibility and the posts." };
  if (values.selection.length === 0) return { error: "Enter at least one selection step." };
  if (!Object.hasOwn(screens, values.screen)) return { error: "Choose a test screen." };
  if (!(await tables.categories().findOne({ _id: values.category }))) return { error: "Choose a category." };
  const rows = await tables.exams().find().toArray();
  if (rows.some((r) => r.slug !== slug && sameName(r.name, values.name))) return { error: "Another exam has this name." };
  let id = slug;
  if (slug) {
    const { matchedCount } = await tables.exams().updateOne({ _id: slug }, { $set: values });
    if (!matchedCount) return { error: "This exam was deleted." };
  } else {
    id = slugOf(values.name, rows.map((r) => r.slug));
    await tables.exams().insertOne({ _id: id, slug: id, ...values, stages: [], order: nextOrder(rows) });
  }
  done(`/admin/exams/${id}`);
}

/** The rows that the stage form sends as one JSON field. */
function rowsOf(form: FormData, name: string): Record<string, unknown>[] {
  try {
    const list: unknown = JSON.parse(String(form.get(name)));
    return Array.isArray(list) ? list.filter((r) => r && typeof r === "object").slice(0, 30) : [];
  } catch {
    return [];
  }
}

const cell = (value: unknown, max = 100) => String(value ?? "").trim().slice(0, max);

/** Students who already have a result in a live exam of this stage. */
async function joinedLive(exam: string, stage: string) {
  const live = await tables.live().find({ exam, stage }).toArray();
  return live.length ? tables.attempts().countDocuments({ liveId: { $in: live.map((l) => l.id) } }) : 0;
}

export async function saveStage(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const examSlug = text(form, "exam");
  const slug = text(form, "slug");
  const exam = await tables.exams().findOne({ _id: examSlug });
  if (!exam) return { error: "This exam was deleted." };
  const old = exam.stages.find((s) => s.slug === slug);
  if (slug && !old) return { error: "This stage was deleted." };

  const known = new Map((await tables.subjects().find().toArray()).map((s) => [s.slug, s.name]));
  const subjects = rowsOf(form, "subjects").filter((r) => known.has(cell(r.key))).map((r) => {
    const key = cell(r.key);
    const name = cell(r.name, 80);
    return { key, ...(name && name !== known.get(key) ? { name } : {}), ...(r.extra === true ? { extra: true } : {}) };
  });
  const pattern = rowsOf(form, "pattern").flatMap((r): PatternRow[] => {
    const part = cell(r.part);
    return part
      ? [{ part, questions: cell(r.questions, 20), marks: cell(r.marks, 20), time: cell(r.time, 30), ...(r.qualifying === true ? { qualifying: true } : {}) }]
      : [];
  });
  const section = text(form, "sectionMinutes");
  const values: Omit<StageRow, "slug" | "hidden" | "sectionMinutes"> = {
    name: text(form, "name", 40),
    official: text(form, "official", 60),
    summary: text(form, "summary"),
    duration: text(form, "duration", 80),
    patternNote: text(form, "patternNote", 300),
    minutes: Number(text(form, "minutes")),
    marks: parseMarks(text(form, "marks", 12)),
    negative: parseMarks(text(form, "negative", 12) || "0"),
    subjects,
    pattern,
  };
  const main = subjects.filter((s) => !s.extra);
  const sectionMinutes = section ? Number(section) : undefined;

  if (!values.name || !values.official) return { error: "Enter the stage name and its official name." };
  if (!values.duration) return { error: "Enter the time of the real exam." };
  if (exam.stages.some((s) => s.slug !== slug && sameName(s.name, values.name))) return { error: "This exam already has a stage with this name." };
  if (main.length === 0) return { error: "Add at least one subject that is part of the paper." };
  if (main.length > 10) return { error: "A paper can have up to 10 subjects." };
  if (new Set(subjects.map((s) => s.key)).size < subjects.length) return { error: "Each subject can be added only once." };
  if (!Number.isInteger(values.minutes) || values.minutes < 1 || values.minutes > 300) return { error: "Enter a test time between 1 and 300 minutes." };
  if (!(values.marks > 0 && values.marks <= 100)) return { error: "Enter the marks for a correct answer, such as 2." };
  if (!(values.negative >= 0 && values.negative <= values.marks))
    return { error: "Marks taken away must be between 0 and the marks of a correct answer. You can write 0.5 or 1/3." };
  if (sectionMinutes !== undefined && (!Number.isInteger(sectionMinutes) || sectionMinutes * main.length !== values.minutes))
    return { error: `With time for each subject, the test time must be that time × ${main.length} subjects.` };
  if (pattern.length === 0) return { error: "Add at least one row to the exam pattern." };
  // The first row must have a time, because the rows below can share it.
  if (!pattern[0].time) return { error: "Enter the time in the first row of the exam pattern." };

  const scoring = (s: Pick<StageRow, "subjects" | "marks" | "negative">) =>
    JSON.stringify([s.marks, s.negative, s.subjects.filter((x) => !x.extra).map((x) => x.key)]);
  if (old && scoring(old) !== scoring(values)) {
    const joined = await joinedLive(examSlug, slug);
    if (joined)
      return { error: `${joined} students have taken a live exam of this stage, so its marks and subjects cannot change. Add a new stage instead.` };
  }

  const stage: StageRow = {
    slug: old?.slug ?? slugOf(values.name, exam.stages.map((s) => s.slug)),
    ...values,
    ...(sectionMinutes ? { sectionMinutes } : {}),
    ...(old?.hidden ? { hidden: true } : {}),
  };
  await (old
    ? tables.exams().updateOne({ _id: examSlug, "stages.slug": slug }, { $set: { "stages.$": stage } })
    : tables.exams().updateOne({ _id: examSlug, "stages.slug": { $ne: stage.slug } }, { $push: { stages: stage } }));
  done(`/admin/exams/${examSlug}`);
}

const refresh = () => {
  updateTag(CATALOG);
  return {};
};

/** Hides a category, an exam or a stage from the website, or shows it again. */
export async function setHidden(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const _id = text(form, "id");
  const stage = text(form, "stage");
  const hidden = text(form, "hidden") === "true";
  const kind = text(form, "kind");
  if (kind === "category") await tables.categories().updateOne({ _id }, { $set: { hidden } });
  if (kind === "exam") await tables.exams().updateOne({ _id }, { $set: { hidden } });
  if (kind === "stage") await tables.exams().updateOne({ _id, "stages.slug": stage }, { $set: { "stages.$.hidden": hidden } });
  return refresh();
}

/** Swaps a row with the one above or below it. */
function swapped<T>(rows: T[], index: number, step: number) {
  const other = index + step;
  if (index < 0 || other < 0 || other >= rows.length) return null;
  const next = [...rows];
  [next[index], next[other]] = [next[other], next[index]];
  return next;
}

export async function moveRow(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const stage = text(form, "stage");
  const kind = text(form, "kind");
  const step = text(form, "step") === "up" ? -1 : 1;
  if (kind === "stage") {
    const exam = await tables.exams().findOne({ _id: id });
    const stages = exam && swapped(exam.stages, exam.stages.findIndex((s) => s.slug === stage), step);
    if (stages) await tables.exams().updateOne({ _id: id }, { $set: { stages } });
    return refresh();
  }
  if (kind !== "category" && kind !== "exam" && kind !== "subject") return {};
  // Only the id and the order are used here, which all three tables have.
  const table = { category: tables.categories, exam: tables.exams, subject: tables.subjects }[kind]() as ReturnType<typeof tables.exams>;
  // Exams move only among the exams of their own category.
  const exam = kind === "exam" ? await table.findOne({ _id: id }) : null;
  const rows = await table.find(exam ? { category: exam.category } : {}).sort({ order: 1 }).toArray();
  const places = rows.map((r) => r.order);
  const next = swapped(rows, rows.findIndex((r) => r._id === id), step);
  if (next)
    await table.bulkWrite(next.map((r, i) => ({ updateOne: { filter: { _id: r._id }, update: { $set: { order: places[i] } } } })));
  return refresh();
}

export async function removeCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const used = await tables.exams().countDocuments({ category: id });
  if (used) return { error: `${used} ${used === 1 ? "exam uses" : "exams use"} this category. Move or delete them first, or hide the category.` };
  await tables.categories().deleteOne({ _id: id });
  done("/admin/categories");
}

export async function removeSubject(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const exams = await tables.exams().find({ "stages.subjects.key": id }).toArray();
  if (exams.length) return { error: `Used in ${exams.map((e) => e.name).join(", ")}. Remove it from those exams first.` };
  const questions = await tables.questions().countDocuments({ subject: id });
  if (questions) return { error: `This subject still has ${questions} questions in the question bank or in question papers.` };
  await tables.subjects().deleteOne({ _id: id });
  done("/admin/subjects");
}

const liveNames = async (filter: { exam: string; stage?: string }) => (await tables.live().find(filter).toArray()).map((l) => l.title).join(", ");

export async function removeExam(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const used = await liveNames({ exam: id });
  if (used) return { error: `Live exams use this exam: ${used}. Delete them first, or hide this exam.` };
  const papers = await tables.papers().countDocuments({ exam: id });
  if (papers) return { error: `This exam has ${papers} question ${papers === 1 ? "paper" : "papers"}. Delete them first, or hide this exam.` };
  await tables.exams().deleteOne({ _id: id });
  done("/admin/exams");
}

export async function removeStage(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const stage = text(form, "stage");
  const used = await liveNames({ exam: id, stage });
  if (used) return { error: `Live exams use this stage: ${used}. Delete them first, or hide this stage.` };
  const papers = await tables.papers().countDocuments({ exam: id, stage });
  if (papers) return { error: `This stage has ${papers} question ${papers === 1 ? "paper" : "papers"}. Delete them first, or hide this stage.` };
  await tables.exams().updateOne({ _id: id }, { $pull: { stages: { slug: stage } } });
  done(`/admin/exams/${id}`);
}
