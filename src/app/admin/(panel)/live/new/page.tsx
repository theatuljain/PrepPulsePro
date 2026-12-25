import { LiveForm } from "@/components/admin/live-form";
import { requireAdmin } from "@/lib/auth";
import { paperOptions } from "@/lib/live-form";
import { currentTime, toIstInput } from "@/lib/time";

export default async function NewLive() {
  await requireAdmin();
  const now = currentTime();
  return (
    <>
      <h1 className="text-3xl font-bold">Schedule live exam</h1>
      <LiveForm
        papers={paperOptions}
        initial={{
          id: "",
          title: "",
          paper: paperOptions[0].value,
          set: "1",
          minutes: String(paperOptions[0].minutes),
          startAt: toIstInput(now),
          endAt: toIstInput(now + 2 * 3600_000),
        }}
      />
    </>
  );
}
