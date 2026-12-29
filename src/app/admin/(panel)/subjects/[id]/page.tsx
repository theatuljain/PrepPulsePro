import { notFound } from "next/navigation";
import { removeSubject } from "@/app/admin/exam-actions";
import { AdminHead } from "@/components/admin/page-parts";
import { DeleteButton } from "@/components/admin/row-actions";
import { SubjectForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";
import { tables } from "@/lib/store";

export default async function EditSubject({ params }: PageProps<"/admin/subjects/[id]">) {
  await requireAdmin();
  const row = await tables.subjects().findOne({ _id: (await params).id });
  if (!row) notFound();
  return (
    <>
      <AdminHead title={`Edit ${row.name}`} />
      <SubjectForm row={row} />
      <div className="mt-6"><DeleteButton action={removeSubject} id={row.slug} name={row.name} /></div>
    </>
  );
}
