import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CredentialsForm } from "@/components/admin/credentials-form";
import { readDb } from "@/lib/store";
import { login } from "../actions";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro" width={900} height={311} priority className="h-20 w-auto" />
      <h1 className="mt-8 text-3xl font-bold">Admin login</h1>
      <p className="mt-2 text-muted">Forgot the password? On the computer that runs this website, use npm run admin:reset and create a new login.</p>
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <Form />
      </Suspense>
    </main>
  );
}

async function Form() {
  await connection();
  const { admin } = await readDb();
  if (!admin) redirect("/admin/setup");
  return <CredentialsForm action={login} mode="login" />;
}
