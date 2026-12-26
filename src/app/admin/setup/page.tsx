import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CredentialsForm } from "@/components/admin/credentials-form";
import { readDb } from "@/lib/store";
import { createAdmin } from "../actions";

export const metadata: Metadata = { title: "Create your admin login", robots: { index: false } };

export default function SetupPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro" width={900} height={311} priority className="h-20 w-auto" />
      <h1 className="mt-8 text-3xl font-bold">Create your admin login</h1>
      <p className="mt-2 text-muted">Choose your own ID and password. The password is stored in a scrambled (hashed) form, so nobody can read it.</p>
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <Form />
      </Suspense>
    </main>
  );
}

async function Form() {
  await connection();
  const { admin } = await readDb();
  if (admin) redirect("/admin/login");
  return <CredentialsForm action={createAdmin} mode="setup" />;
}
