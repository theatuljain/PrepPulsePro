import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProfileForm } from "@/components/profile-form";
import { getShown } from "@/lib/catalog-data";
import { currentStudent, safeNext, studentInfo } from "@/lib/student";

export const metadata: Metadata = { title: "Complete your profile", robots: { index: false } };

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <>
      <h1 className="text-3xl font-bold">Complete your profile</h1>
      <p className="mt-2 text-muted">You fill this in only once.</p>
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/welcome">, "searchParams">) {
  const next = safeNext((await searchParams).next);
  const student = await currentStudent();
  if (!student) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (student.phone) redirect(next);
  const { categories, exams } = await getShown();
  return <ProfileForm student={studentInfo(student)} categories={categories} exams={exams} next={next} />;
}
