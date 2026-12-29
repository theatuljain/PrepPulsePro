import "server-only";
import { questionCounts, tables } from "./store";

/** What the stage form needs. Rows lose their _id, because only plain data can go to the browser. */
export async function stageFormData(id: string) {
  const [exam, subjects, counts] = await Promise.all([
    tables.exams().findOne({ _id: id }),
    tables.subjects().find().sort({ order: 1 }).toArray(),
    questionCounts(),
  ]);
  return exam && { exam, counts, subjects: subjects.map(({ slug, name, topics, order }) => ({ slug, name, topics, order })) };
}
