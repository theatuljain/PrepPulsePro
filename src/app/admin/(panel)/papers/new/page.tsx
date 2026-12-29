import { PaperUpload } from "@/components/admin/paper-forms";
import { AdminHead, BackLink, Empty } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { tables } from "@/lib/store";

export default async function NewPaper() {
  await requireAdmin();
  const exams = await tables.exams().find().sort({ order: 1 }).toArray();
  const papers = exams.flatMap((e) => e.stages.map((s) => ({ value: `${e.slug}.${s.slug}`, label: `${e.name} ${s.name} (${s.official})`, minutes: s.minutes })));
  return (
    <>
      <BackLink href="/admin/papers">All question papers</BackLink>
      <AdminHead title="Upload a question paper" text="Questions, options, answers, solutions and pictures all come from one sheet. You check everything before students see it." />
      {papers.length ? <PaperUpload papers={papers} /> : <Empty>Add an exam with a stage first, under Exams.</Empty>}
    </>
  );
}
