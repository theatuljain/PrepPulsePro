"use client";

import { deleteLive } from "@/app/admin/actions";

export function DeleteLive({ id, joined }: { id: string; joined: number }) {
  return (
    <form
      action={deleteLive}
      onSubmit={(e) => {
        const extra = joined ? ` The results of ${joined} students will also be deleted.` : "";
        if (!confirm(`Delete this live exam?${extra}`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="btn border-2 border-skip bg-white text-skip hover:bg-skip hover:text-white">
        Delete live exam
      </button>
    </form>
  );
}
