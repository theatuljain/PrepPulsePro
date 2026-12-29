"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useRef, useState } from "react";
import { savePaper, setPublished } from "@/app/admin/paper-actions";
import type { UploadAnswer } from "@/app/admin/paper-upload/route";
import { markText } from "@/lib/exams";
import type { PaperRow } from "@/types";
import { Field } from "./setup-form";

/** Mock test or previous year paper, with the boxes that only the second one needs. */
function KindFields({ row }: { row?: PaperRow }) {
  const [kind, setKind] = useState(row?.year ? "pyq" : "mock");
  return (
    <>
      <label className="block font-semibold">
        Kind of paper
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className="field font-normal">
          <option value="mock">Mock test</option>
          <option value="pyq">Previous year paper</option>
        </select>
      </label>
      {kind === "pyq" && (
        <>
          <Field label="Year of the exam" name="year" type="number" min={1990} max={2100} required defaultValue={row?.year} placeholder="2025" />
          <Field label="Date and shift (optional)" name="held" maxLength={60} defaultValue={row?.held} placeholder="10 Sep 2025, Shift 1" />
        </>
      )}
    </>
  );
}

const LIMIT = 4 * 1024 * 1024;

export function PaperUpload({ papers }: { papers: { value: string; label: string; minutes: number }[] }) {
  const router = useRouter();
  const [state, setState] = useState<UploadAnswer>({});
  const [pending, setPending] = useState(false);
  const [paper, setPaper] = useState(papers[0].value);
  const [minutes, setMinutes] = useState(String(papers[0].minutes));
  const file = useRef<HTMLInputElement>(null);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sheet = file.current?.files?.[0];
    if (!sheet) return setState({ error: "Choose the Excel or CSV file." });
    if (sheet.size > LIMIT) return setState({ error: "Choose a file smaller than 4 MB." });
    const details = new URLSearchParams();
    for (const [name, value] of new FormData(event.currentTarget)) if (typeof value === "string") details.set(name, value);
    setState({});
    setPending(true);
    try {
      const res = await fetch(`/admin/paper-upload?${details}`, { method: "POST", body: sheet });
      const answer = (await res.json()) as UploadAnswer;
      if (answer.id) return router.push(`/admin/papers/${answer.id}`);
      setState(answer);
    } catch {
      // The browser refuses to send a file that was saved again after it was chosen.
      setState({ error: "The file was not uploaded. Choose the file again and check your internet connection." });
    }
    // The same file name can then be chosen again after it is corrected.
    if (file.current) file.current.value = "";
    setPending(false);
  }

  return (
    <form onSubmit={upload} className="panel grid max-w-4xl gap-5 p-5 sm:grid-cols-2 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-mist p-4 sm:col-span-2">
        <p className="max-w-md">New to this? The template has every column, two examples and a page of help.</p>
        <a href="/admin/paper-template" className="btn btn-plain gap-2"><Download aria-hidden className="size-5" /> Download template</a>
      </div>
      <Field label="Name shown to students" name="title" required maxLength={100} placeholder="SSC CGL Reasoning mock test 1" wide />
      <label className="block font-semibold">
        Exam
        <select
          name="paper"
          value={paper}
          onChange={(e) => {
            setPaper(e.target.value);
            setMinutes(String(papers.find((p) => p.value === e.target.value)?.minutes ?? minutes));
          }}
          className="field font-normal"
        >
          {papers.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </label>
      <label className="block font-semibold">
        Time in minutes
        <input name="minutes" type="number" min={1} max={300} required value={minutes} onChange={(e) => setMinutes(e.target.value)} className="field font-normal" />
      </label>
      <KindFields />
      <label className="block font-semibold sm:col-span-2">
        Excel file (.xlsx) or CSV, up to 4 MB
        <input ref={file} type="file" required accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" className="field py-2 font-normal" />
        <span className="mt-1 block text-sm font-normal text-muted">Use Excel when questions have pictures. A CSV file cannot hold pictures.</span>
      </label>
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-4 font-semibold text-skip">{state.error}</p>}
        {state.problems && (
          <div role="alert" className="mb-5 rounded-xl border border-skip bg-[#fdf3f1] p-4">
            <h2 className="font-sans font-bold text-skip">
              Nothing was saved. Correct {state.problems.length === 1 ? "this" : `these ${state.problems.length} things`} in the sheet, then choose the file again.
            </h2>
            <ul className="mt-2 max-h-96 list-disc space-y-1.5 overflow-y-auto pl-5">
              {state.problems.slice(0, 60).map((p, i) => <li key={i}>{p}</li>)}
              {state.problems.length > 60 && <li>And {state.problems.length - 60} more.</li>}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <button className="btn btn-primary" disabled={pending}>{pending ? "Reading the sheet…" : "Upload and preview"}</button>
          <Link href="/admin/papers" className="btn btn-plain">Cancel</Link>
        </div>
      </div>
    </form>
  );
}

export function PublishButton({ id, title, published, main }: { id: string; title: string; published: boolean; main?: boolean }) {
  const [, change, pending] = useActionState(setPublished, {});
  return (
    <form action={change}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="published" value={String(!published)} />
      <button aria-label={`${published ? "Hide" : "Publish"} ${title}`} disabled={pending} className={`btn ${main && !published ? "btn-primary" : "btn-plain px-4"}`}>
        {published ? "Hide" : "Publish"}
      </button>
    </form>
  );
}

export function PaperSettings({ row }: { row: PaperRow }) {
  const [state, save, pending] = useActionState(savePaper, {});
  return (
    <form
      // Nothing typed is lost when the server reports a problem.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        startTransition(() => save(form));
      }}
      className="grid gap-5 border-t border-line p-5 sm:grid-cols-2"
    >
      <input type="hidden" name="id" value={row.id} />
      <Field label="Name shown to students" name="title" required maxLength={100} defaultValue={row.title} wide />
      <Field label="Time in minutes" name="minutes" type="number" min={1} max={300} required defaultValue={row.minutes} />
      <KindFields row={row} />
      <Field label="Marks for a correct answer" name="marks" required maxLength={12} defaultValue={markText(row.marks)} />
      <Field label="Marks taken away for a wrong answer" name="negative" maxLength={12} defaultValue={markText(row.negative)} hint="Write 0 for no negative marking. A fraction such as 1/3 also works." />
      <div className="sm:col-span-2">
        {state.error && <p role="alert" className="mb-4 font-semibold text-skip">{state.error}</p>}
        {state.done && <p role="status" className="mb-4 font-semibold text-done">{state.done}</p>}
        <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
      </div>
    </form>
  );
}
