import { notFound } from "next/navigation";
import { AdminHead, BackLink } from "@/components/admin/page-parts";
import { StageForm } from "@/components/admin/stage-form";
import { requireAdmin } from "@/lib/auth";
import { stageFormData } from "@/lib/stage-form-data";

export default async function NewStage({ params }: PageProps<"/admin/exams/[id]/stages/new">) {
  await requireAdmin();
  const { id } = await params;
  const data = await stageFormData(id);
  if (!data) notFound();
  return (
    <>
      <BackLink href={`/admin/exams/${id}`}>{data.exam.name}</BackLink>
      <AdminHead title="Add stage" text="Sectional tests, full mock tests and previous year style papers are made from these settings." />
      <StageForm exam={id} subjects={data.subjects} counts={data.counts} />
    </>
  );
}
