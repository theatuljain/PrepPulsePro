import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButtons } from "@/components/logout-buttons";
import { PageHead } from "@/components/page-head";
import { ProfileForm } from "@/components/profile-form";
import { SpaceTabs } from "@/components/site-nav";
import { getShown } from "@/lib/catalog-data";
import { currentStudent, studentInfo } from "@/lib/student";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default function ProfilePage() {
  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <SpaceTabs active="/profile" />
      <PageHead title="Profile" text="Your name, mobile number and exam." />
      <Suspense fallback={<p className="mt-6">Opening your profile…</p>}>
        <Profile />
      </Suspense>
    </div>
  );
}

async function Profile() {
  const student = await currentStudent();
  if (!student) redirect("/login?next=/profile");
  if (!student.phone) redirect("/welcome?next=/profile");
  const { categories, exams } = await getShown();
  return (
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
      <section className="panel p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Your details</h2>
        <p className="mt-1 text-muted">You log in with <span className="break-all">{student.email}</span></p>
        <ProfileForm student={studentInfo(student)} categories={categories} exams={exams} />
      </section>
      <section className="panel p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Log out</h2>
        <p className="mt-1 text-muted">Your reports and saved items stay in your account. They are removed from this browser.</p>
        <LogoutButtons />
      </section>
    </div>
  );
}
