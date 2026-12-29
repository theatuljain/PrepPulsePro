import { LiveForm } from "@/components/admin/live-form";
import { AdminHead, Empty } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { loadCatalog } from "@/lib/catalog-data";
import { paperOptions } from "@/lib/live-form";
import { currentTime, toIstInput } from "@/lib/time";

export default async function NewLive() {
  await requireAdmin();
  const now = currentTime();
  const papers = paperOptions((await loadCatalog()).exams);
  if (papers.length === 0) {
    return (
      <>
        <AdminHead title="Schedule live exam" />
        <Empty>No exam has a paper with questions yet. Add one under Exams first.</Empty>
      </>
    );
  }
  return (
    <>
      <AdminHead title="Schedule live exam" text="Students see it on the website as soon as you save it." />
      <LiveForm
        papers={papers}
        initial={{
          id: "",
          title: "",
          paper: papers[0].value,
          set: "1",
          minutes: String(papers[0].minutes),
          startAt: toIstInput(now),
          endAt: toIstInput(now + 2 * 3600_000),
        }}
      />
    </>
  );
}
