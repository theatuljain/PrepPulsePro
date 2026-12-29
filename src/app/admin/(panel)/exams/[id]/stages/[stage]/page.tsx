import { notFound } from "next/navigation";
import { removeStage } from "@/app/admin/exam-actions";
import { AdminHead, BackLink } from "@/components/admin/page-parts";
import { DeleteButton } from "@/components/admin/row-actions";
import { StageForm } from "@/components/admin/stage-form";
import { requireAdmin } from "@/lib/auth";
import { stageFormData } from "@/lib/stage-form-data";

export default async function EditStage({ params }: PageProps<"/admin/exams/[id]/stages/[stage]">) {
  await requireAdmin();
  const { id, stage: slug } = await params;
  const data = await stageFormData(id);
  const stage = data?.exam.stages.find((s) => s.slug === slug);
  if (!data || !stage) notFound();
  return (
    <>
      <BackLink href={`/admin/exams/${id}`}>{data.exam.name}</BackLink>
      <AdminHead title={`Edit ${data.exam.name} ${stage.name}`} />
      <StageForm exam={id} stage={stage} subjects={data.subjects} counts={data.counts} />
      <div className="mt-6">
        <DeleteButton action={removeStage} id={id} stage={slug} name={stage.name} warning="Its tests leave the website. Scores of students stay." />
      </div>
    </>
  );
}
