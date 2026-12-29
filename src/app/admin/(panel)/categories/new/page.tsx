import { AdminHead } from "@/components/admin/page-parts";
import { CategoryForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";

export default async function NewCategory() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="Add category" text="It appears on the website once it has an exam with a paper." />
      <CategoryForm />
    </>
  );
}
