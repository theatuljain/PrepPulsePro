import { notFound } from "next/navigation";
import { DeleteLive } from "@/components/admin/delete-live";
import { LiveForm } from "@/components/admin/live-form";
import { AdminHead } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { paperOptions } from "@/lib/live-form";
import { countJoined, findLive } from "@/lib/store";
import { toIstInput } from "@/lib/time";

export default async function EditLive({ params }: PageProps<"/admin/live/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const l = await findLive(id);
  if (!l) notFound();
  return (
    <>
      <AdminHead title="Edit live exam" />
      <LiveForm
        papers={paperOptions((await loadCatalog()).exams)}
        initial={{
          id: l.id,
          title: l.title,
          paper: `${l.exam}.${l.stage}`,
          set: String(l.set),
          minutes: String(l.minutes),
          startAt: toIstInput(l.startAt),
          endAt: toIstInput(l.endAt),
        }}
      />
      <div className="mt-6 max-w-3xl">
        <DeleteLive id={l.id} joined={await countJoined(id)} />
      </div>
    </>
  );
}
