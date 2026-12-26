import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { SavedView } from "@/components/saved-view";
import { SpaceTabs } from "@/components/site-nav";

export const metadata: Metadata = { title: "Saved questions", robots: { index: false } };

export default function SavedPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/saved" />
      <PageHead title="Saved questions" text="Questions you saved in this browser, arranged by exam, stage and subject." />
      <SavedView />
    </div>
  );
}
