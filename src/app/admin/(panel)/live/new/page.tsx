import { LiveForm } from "@/components/admin/live-form";
import { AdminHead } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { paperOptions } from "@/lib/live-form";
import { currentTime, toIstInput } from "@/lib/time";

export default async function NewLive() {
  await requireAdmin();
  const now = currentTime();
  return (
    <>
      <AdminHead title="Schedule live exam" text="Students see it on the website as soon as you save it." />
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
