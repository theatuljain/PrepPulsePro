import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { ReportsView } from "@/components/reports-view";
import { SpaceTabs } from "@/components/site-nav";

export const metadata: Metadata = { title: "My reports", robots: { index: false } };

export default function ReportsPage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/reports" />
      <PageHead title="My reports" text="Your scores, accuracy and time from every test taken in this browser." />
      <ReportsView />
    </div>
  );
}
