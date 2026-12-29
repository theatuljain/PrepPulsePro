import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CredentialsForm } from "@/components/admin/credentials-form";
import { EntryPage } from "@/components/admin/page-parts";
import { setupOpen } from "@/lib/auth";
import { findAdmin } from "@/lib/store";
import { createAdmin } from "../actions";

export const metadata: Metadata = { title: "Create your admin login", robots: { index: false } };

export default function SetupPage() {
  return (
    <EntryPage title="Create the admin login" text="Choose the first ID and password. The admin can change both later under My account.">
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <Form />
      </Suspense>
    </EntryPage>
  );
}

async function Form() {
  await connection();
  if (!setupOpen || (await findAdmin())) redirect("/admin/login");
  return <CredentialsForm action={createAdmin} mode="setup" />;
}
