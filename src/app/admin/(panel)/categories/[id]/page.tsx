import { notFound } from "next/navigation";
import { removeCategory } from "@/app/admin/exam-actions";
import { AdminHead } from "@/components/admin/page-parts";
import { DeleteButton } from "@/components/admin/row-actions";
import { CategoryForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";
import { tables } from "@/lib/store";

export default async function EditCategory({ params }: PageProps<"/admin/categories/[id]">) {
  await requireAdmin();
  const row = await tables.categories().findOne({ _id: (await params).id });
  if (!row) notFound();
  return (
    <>
      <AdminHead title={`Edit ${row.name}`} />
      <CategoryForm row={row} />
      <div className="mt-6"><DeleteButton action={removeCategory} id={row.slug} name={row.name} /></div>
    </>
  );
}
