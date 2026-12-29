"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { CATALOG } from "@/lib/catalog-data";
import { parseMarks } from "@/lib/marks";
import { paperDetails } from "@/lib/paper-form";
import { savePicture } from "@/lib/pictures";
import { tables } from "@/lib/store";
import type { Picture } from "@/types";
import type { FormState } from "./actions";

const text = (form: FormData, name: string, max = 4000) => String(form.get(name) ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);

function done(path: string): never {
  updateTag(CATALOG);
  redirect(path);
}

export async function setPublished(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  await tables.papers().updateOne({ _id: text(form, "id") }, { $set: { published: text(form, "published") === "true" } });
  updateTag(CATALOG);
  return {};
}

export async function savePaper(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const details = paperDetails((name) => text(form, name));
  if ("error" in details) return details;
  const marks = parseMarks(text(form, "marks", 12));
  const negative = parseMarks(text(form, "negative", 12) || "0");
  if (!(marks > 0 && marks <= 100)) return { error: "Enter the marks for a correct answer, such as 2." };
  if (!(negative >= 0 && negative <= marks)) return { error: "Marks taken away must be between 0 and the marks of a correct answer. You can write 0.5 or 1/3." };
  const { year, held, ...rest } = details;
  const { matchedCount } = await tables.papers().updateOne(
    { _id: id },
    {
      $set: { ...rest, marks, negative, ...(year ? { year } : {}), ...(held ? { held } : {}) },
      $unset: { ...(year ? {} : { year: "" }), ...(held ? {} : { held: "" }) },
    },
  );
  if (!matchedCount) return { error: "This paper was deleted." };
  updateTag(CATALOG);
  return { done: "Saved." };
}

/** Scores that students already have stay in Practice scores. */
export async function removePaper(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  await tables.papers().deleteOne({ _id: id });
  const questions = await tables.questions().find({ paper: id }).project<{ _id: string }>({ _id: 1 }).toArray();
  await Promise.all([
    tables.questions().deleteMany({ paper: id }),
    tables.images().deleteMany({ paper: id }),
    tables.reports().deleteMany({ questionId: { $in: questions.map((q) => q._id) } }),
  ]);
  done("/admin/papers");
}

export async function saveQuestion(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const old = await tables.questions().findOne({ _id: id });
  if (!old) return { error: "This question was deleted." };

  const all = [0, 1, 2, 3, 4];
  const files = new Map<string, File>();
  for (const name of ["image", "solutionImage", ...all.map((i) => `optionImage${i}`)]) {
    const file = form.get(name);
    if (file instanceof File && file.size > 0) files.set(name, file);
  }
  const kept = (name: string, before: Picture | null | undefined) => (form.get(`remove_${name}`) ? null : (before ?? null));
  const willHave = (name: string, before: Picture | null | undefined) => files.has(name) || !!kept(name, before);

  const en = text(form, "text");
  const hi = text(form, "textHi");
  const typed = all.map((i) => ({ en: text(form, `option${i}`, 1000), hi: text(form, `optionHi${i}`, 1000) }));
  const last = typed.findLastIndex((o, i) => o.en || o.hi || willHave(`optionImage${i}`, old.optionImages?.[i]));
  const count = Math.max(last + 1, 4);
  const answer = Number(text(form, "answer") || NaN);

  if (!en && !hi && !willHave("image", old.image)) return { error: "Enter the question, or add its picture." };
  for (let i = 0; i < count; i++)
    if (!typed[i].en && !typed[i].hi && !willHave(`optionImage${i}`, old.optionImages?.[i]))
      return { error: `Option ${"ABCDE"[i]} is empty. Enter its text, or add its picture.` };
  if (!Number.isInteger(answer) || answer < 0 || answer >= count) return { error: "Choose the correct option." };

  const store = old.paper ?? "bank";
  const saved = new Map<string, Picture>();
  for (const [name, file] of files) {
    const picture = await savePicture(store, new Uint8Array(await file.arrayBuffer()));
    if (!picture) return { error: `“${file.name}” cannot be shown as a picture. Choose a PNG or JPG file.` };
    saved.set(name, picture);
  }
  const final = (name: string, before: Picture | null | undefined) => saved.get(name) ?? kept(name, before);
  const options = typed.slice(0, count);
  const optionImages = options.map((_, i) => final(`optionImage${i}`, old.optionImages?.[i]));
  const explanation = text(form, "explanation");
  const explanationHi = text(form, "explanationHi");

  const values = {
    text: en || hi,
    options: options.map((o) => o.en || o.hi),
    answer,
    explanation: explanation || explanationHi,
  };
  const extras = {
    hi: en && hi ? { text: hi, options: options.map((o) => o.hi || o.en) } : undefined,
    explanationHi: explanation && explanationHi ? explanationHi : undefined,
    image: final("image", old.image) ?? undefined,
    optionImages: optionImages.some(Boolean) ? optionImages : undefined,
    solutionImage: final("solutionImage", old.solutionImage) ?? undefined,
  };
  const given = Object.entries(extras);
  await tables.questions().updateOne(
    { _id: id },
    {
      $set: { ...values, ...Object.fromEntries(given.filter(([, v]) => v !== undefined)) },
      $unset: Object.fromEntries(given.filter(([, v]) => v === undefined).map(([k]) => [k, ""])),
    },
  );
  done(old.paper ? `/admin/papers/${old.paper}#${id}` : `/admin/questions?subject=${old.subject}#${id}`);
}

export async function removeQuestion(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(form, "id");
  const question = await tables.questions().findOne({ _id: id });
  // The sample tests and earlier live exams depend on the order of the bank, so only questions of uploaded papers can go.
  if (!question?.paper) return { error: "Only questions of an uploaded paper can be deleted." };
  const { paper } = question;
  const others = await tables.questions().countDocuments({ paper, _id: { $ne: id } });
  if (others === 0) return { error: "This is the only question of the paper. Delete the paper instead." };
  await tables.questions().deleteOne({ _id: id });
  await Promise.all([tables.papers().updateOne({ _id: paper }, { $set: { count: others } }), tables.reports().deleteMany({ questionId: id })]);
  done(`/admin/papers/${paper}`);
}
