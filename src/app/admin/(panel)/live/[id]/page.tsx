import { notFound } from "next/navigation";
import { DeleteLive } from "@/components/admin/delete-live";
import { LiveForm } from "@/components/admin/live-form";
import { requireAdmin } from "@/lib/auth";
import { paperOptions } from "@/lib/live-form";
import { readDb } from "@/lib/store";
import { toIstInput } from "@/lib/time";

export default async function EditLive({ params }: PageProps<"/admin/live/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const db = await readDb();
  const l = db.live.find((x) => x.id === id);
  if (!l) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold">Edit live exam</h1>
      <LiveForm
        papers={paperOptions}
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
      <div className="mt-12 max-w-2xl border-t border-line pt-6">
        <DeleteLive id={l.id} joined={db.attempts.filter((a) => a.liveId === id).length} />
      </div>
    </>
  );
}
