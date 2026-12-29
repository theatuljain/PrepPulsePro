import { AdminHead } from "@/components/admin/page-parts";
import { SubjectForm } from "@/components/admin/setup-fields";
import { requireAdmin } from "@/lib/auth";

export default async function NewSubject() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="Add subject" text="After this, add it to a stage of an exam." />
      <SubjectForm />
    </>
  );
}
