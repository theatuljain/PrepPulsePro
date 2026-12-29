import { CredentialsForm } from "@/components/admin/credentials-form";
import { AdminHead } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/auth";
import { changeAccount } from "../../actions";

export default async function Account() {
  const { username } = await requireAdmin();
  return (
    <>
      <AdminHead title="My account" text="Change your admin ID or password whenever you like. This logs out every other device." />
      <div className="panel max-w-lg p-6 pt-0">
        <CredentialsForm action={changeAccount} mode="change" username={username} />
      </div>
    </>
  );
}
