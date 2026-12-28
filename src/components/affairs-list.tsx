"use client";

import { CalendarDays, Download, FileText } from "lucide-react";
import { useState } from "react";
import { fileSize, monthName } from "@/lib/time";
import type { Affair } from "@/types";

/** One box for each month of the chosen year, newest first. */
export function AffairsList({ affairs, month: current }: { affairs: Affair[]; month: string }) {
  const years = [...new Set([current, ...affairs.map((a) => a.month)].map((m) => m.slice(0, 4)))].toSorted().toReversed();
  const [picked, setYear] = useState("");
  const year = years.includes(picked) ? picked : years[0];
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(12 - i).padStart(2, "0")}`).filter((m) => m <= current);

  return (
    <section className="mt-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Monthly PDFs, {year}</h2>
        {years.length > 1 && (
          <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
            {years.map((y) => (
              <button
                key={y}
                aria-pressed={y === year}
                onClick={() => setYear(y)}
                className={`min-h-11 rounded-full border px-4 font-semibold transition-colors ${
                  y === year ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="mt-4 grid items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {months.map((m) => {
          const files = affairs.filter((a) => a.month === m);
          const name = monthName(m).split(" ")[0];
          return (
            <li
              key={m}
              className={`rounded-2xl border p-5 ${files.length ? "border-line bg-white" : "border-dashed border-[#cfc8b8]"}`}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${files.length ? "bg-brand text-gold" : "bg-mist text-muted"}`}
                >
                  <CalendarDays className="size-5" />
                </span>
                <div>
                  <h3 className={`text-xl leading-tight font-bold ${files.length ? "" : "text-muted"}`}>{name}</h3>
                  <p className="text-muted">
                    {files.length ? `${files.length} ${files.length === 1 ? "PDF" : "PDFs"}` : "Not added yet"}
                  </p>
                </div>
              </div>
              {files.length > 0 && (
                <ul className="mt-4 space-y-4 border-t border-line pt-4">
                  {files.map((a) => (
                    <li key={a.id}>
                      <p className="flex justify-between gap-4 font-semibold">
                        <span className="min-w-0 break-words">{a.title}</span>
                        <span className="shrink-0 font-normal text-muted">{fileSize(a.size)}</span>
                      </p>
                      <div className="mt-2.5 flex gap-2.5">
                        <a href={`/current-affairs/file/${a.id}`} target="_blank" aria-label={`Read ${a.title}, opens in a new tab`} className="btn btn-primary flex-1 gap-2 px-3">
                          <FileText aria-hidden className="size-4" /> Read
                        </a>
                        <a href={`/current-affairs/file/${a.id}?download`} aria-label={`Download ${a.title}`} className="btn btn-plain flex-1 gap-2 px-3">
                          <Download aria-hidden className="size-4" /> Download
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
