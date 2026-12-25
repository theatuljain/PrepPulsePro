import { CredentialsForm } from "@/components/admin/credentials-form";
import { requireAdmin } from "@/lib/auth";
import { changeAccount } from "../../actions";

export default async function Account() {
  const { username } = await requireAdmin();
  return (
    <>
      <h1 className="text-3xl font-bold">Admin login</h1>
      <p className="mt-2 max-w-xl text-muted">Change your admin ID or password. This logs out every other device.</p>
      <CredentialsForm action={changeAccount} mode="change" username={username} />
    </>
  );
}
