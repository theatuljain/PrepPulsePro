"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { tables } from "@/lib/store";
import type { FormState } from "./actions";

/** A blocked student is logged out everywhere and cannot log in again. The data stays. */
export async function setBlocked(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const blocked = form.get("blocked") === "true";
  const { matchedCount } = await tables.students().updateOne({ _id: id }, blocked ? { $set: { blocked } } : { $unset: { blocked: "" } });
  if (!matchedCount) return { error: "This student was not found." };
  if (blocked) await tables.sessions().deleteMany({ studentId: id });
  revalidatePath("/admin/students", "layout");
  return {};
}
