import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryCards, ExamChooser } from "@/components/exam-chooser";
import { PageHead } from "@/components/page-head";

export const metadata: Metadata = { title: "Choose your exam" };

export default function ExamsPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <PageHead
        title="What are you preparing for?"
        text="Open a category, then pick your exam and paper. SSC tests are ready now."
      />
      <Suspense fallback={<CategoryCards />}>
        <ExamChooser />
      </Suspense>
    </div>
  );
}
