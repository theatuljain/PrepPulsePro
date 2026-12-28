import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { SavedTestsView } from "@/components/saved-tests-view";
import { SpaceTabs } from "@/components/site-nav";

export const metadata: Metadata = { title: "Saved tests", robots: { index: false } };

export default function SavedTestsPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/saved-tests" />
      <PageHead title="Saved tests" text="Mock tests and previous year papers you saved in this browser, arranged by exam." />
      <SavedTestsView />
    </div>
  );
}
