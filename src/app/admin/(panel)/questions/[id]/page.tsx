import { notFound } from "next/navigation";
import { removeQuestion } from "@/app/admin/paper-actions";
import { AdminHead, BackLink } from "@/components/admin/page-parts";
import { QuestionForm } from "@/components/admin/question-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { requireAdmin } from "@/lib/auth";
import { findQuestion, tables } from "@/lib/store";

export default async function EditQuestion({ params }: PageProps<"/admin/questions/[id]">) {
  await requireAdmin();
  const row = await findQuestion((await params).id);
  if (!row) notFound();
  const paper = row.paper ? await tables.papers().findOne({ _id: row.paper }) : null;
  const back = row.paper ? `/admin/papers/${row.paper}` : `/admin/questions?subject=${row.subject}`;
  const { _id, ...q } = row;
  return (
    <>
      <BackLink href={back}>{paper?.title ?? "Question bank"}</BackLink>
      <AdminHead title="Edit question" text={paper ? undefined : "Several sample tests use this question. The change shows in all of them."} />
      <QuestionForm q={q} back={back} />
      {row.paper && <div className="mt-6"><DeleteButton action={removeQuestion} id={_id} name="this question" warning="It leaves the paper." /></div>}
    </>
  );
}
