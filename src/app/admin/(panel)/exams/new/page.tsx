import { AdminHead, Empty } from "@/components/admin/page-parts";
import { ExamForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";
import { tables } from "@/lib/store";

export default async function NewExam({ searchParams }: PageProps<"/admin/exams/new">) {
  await requireAdmin();
  const { category } = await searchParams;
  const categories = await tables.categories().find().sort({ order: 1 }).toArray();
  return (
    <>
      <AdminHead title="Add exam" text="After saving, add its first stage. The exam then appears on the website." />
      {categories.length === 0
        ? <Empty>Add a category first.</Empty>
        : <ExamForm categories={categories} category={categories.find((c) => c.slug === category)?.slug} />}
    </>
  );
}
