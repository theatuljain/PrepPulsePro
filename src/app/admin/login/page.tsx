import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CredentialsForm } from "@/components/admin/credentials-form";
import { EntryPage } from "@/components/admin/page-parts";
import { setupOpen } from "@/lib/auth";
import { findAdmin } from "@/lib/store";
import { login } from "../actions";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <EntryPage title="Admin login" text="Enter the admin ID and password.">
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <Form />
      </Suspense>
    </EntryPage>
  );
}

async function Form() {
  await connection();
  if (setupOpen && !(await findAdmin())) redirect("/admin/setup");
  return <CredentialsForm action={login} mode="login" />;
}
