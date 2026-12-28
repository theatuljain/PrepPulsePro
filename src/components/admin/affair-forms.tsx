"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteAffair, type FormState } from "@/app/admin/actions";
import { MAX_PDF_MB, monthName } from "@/lib/time";

export function AffairUpload({ current }: { current: string }) {
  const router = useRouter();
  const [month, setMonth] = useState(current);
  const [title, setTitle] = useState("");
  const [state, setState] = useState<FormState>({});
  const [pending, setPending] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    const file = input.current?.files?.[0];
    if (!file) return setState({ error: "Choose a PDF file." });
    if (file.size > MAX_PDF_MB * 1024 * 1024) return setState({ error: `Choose a PDF smaller than ${MAX_PDF_MB} MB.` });
    setState({});
    setPending(true);
    try {
      const res = await fetch(`/admin/affairs-upload?${new URLSearchParams({ month, title })}`, { method: "POST", body: file });
      const answer = (await res.json()) as FormState;
      setState(answer);
      if (answer.done) {
        setTitle("");
        if (input.current) input.current.value = "";
        router.refresh();
      }
    } catch {
      setState({ error: "The file was not uploaded. Check your internet connection and try again." });
    }
    setPending(false);
  }

  return (
    <form onSubmit={upload} className="mt-6 grid max-w-3xl gap-5 rounded-lg border border-line p-5 sm:grid-cols-2">
      <label className="block font-semibold">
        Month
        <input type="month" required max={current} value={month} onChange={(e) => setMonth(e.target.value)} placeholder="2026-12" className="field font-normal" />
      </label>
      <label className="block font-semibold">
        PDF file, up to {MAX_PDF_MB} MB
        <input ref={input} type="file" required accept="application/pdf,.pdf" className="field py-2 font-normal" />
      </label>
      <label className="block font-semibold sm:col-span-2">
        Name shown to students (optional)
        <input maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder={/^\d{4}-\d{2}$/.test(month) ? `${monthName(month)} current affairs` : ""} className="field font-normal" />
      </label>
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-4 font-semibold text-skip">{state.error}</p>}
        {state.done && <p role="status" className="mb-4 font-semibold text-done">{state.done}</p>}
        <button className="btn btn-primary" disabled={pending}>{pending ? "Uploading…" : "Upload PDF"}</button>
      </div>
    </form>
  );
}

export function DeleteAffair({ id, title }: { id: string; title: string }) {
  return (
    <form action={deleteAffair} onSubmit={(e) => !confirm(`Delete "${title}"? Students will no longer see it.`) && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <button aria-label={`Delete ${title}`} className="btn border-2 border-skip bg-white text-skip hover:bg-skip hover:text-white">Delete</button>
    </form>
  );
}
