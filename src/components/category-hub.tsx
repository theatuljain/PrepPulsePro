"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { CatalogItem } from "@/lib/catalog";
import { HubHead } from "./hub-head";

/** Section of a category whose tests are not ready: choose an exam, then see its paper and topics. */
export function CategoryHub({ name, items }: { name: string; items: CatalogItem[] }) {
  const asked = useSearchParams().get("exam");
  const [picked, setPicked] = useState<string | null>();
  // Next keeps this page in memory, so ask again the next time it is opened.
  useEffect(() => () => setPicked(undefined), []);
  // With a single exam there is nothing to choose.
  const id = items.length === 1 ? items[0].id : picked === undefined ? asked : picked;
  const item = items.find((i) => i.id === id);

  return (
    <div className="max-w-[104rem] px-4 py-5 sm:px-8 sm:py-8">
      <HubHead
        title={item ? `${item.name} pattern and topics` : `Which ${name === "Railways" ? "Railway" : name} exam are you preparing for?`}
        text={item ? item.tagline : "Pick your exam to see its paper pattern, eligibility and topics."}
        exams={items}
        active={item?.id ?? null}
        onPick={setPicked}
      />
      {item ? <Details item={item} /> : (
        <section aria-label={`${name} exams`}>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((i) => (
              <li key={i.id} className="card relative flex flex-col p-5">
                <h2 className="text-xl font-bold">
                  <button onClick={() => setPicked(i.id)} className="after:absolute after:inset-0 after:rounded-2xl">
                    {i.name}
                  </button>
                </h2>
                <p className="mt-1 flex-1 text-muted">{i.tagline}</p>
                <p className="mt-2">{i.eligibility}</p>
                <span aria-hidden className="btn btn-primary mt-4">Choose this exam</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Details({ item }: { item: CatalogItem }) {
  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-[#fdf1d8] px-5 py-4">
        <p>
          <strong>{item.name} tests are coming soon.</strong> The SSC tests are ready if you want to practise now.
        </p>
        <Link href="/exams/ssc" className="btn btn-primary">Open SSC tests</Link>
      </div>
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
        <section className="min-w-0 space-y-6">
          {item.patterns.map((p) => (
            <div key={p.name}>
              <h2 className="text-xl font-bold">{p.name}</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white">
                <table className="w-full text-left">
                  <thead className="bg-mist">
                    <tr>
                      <th className="px-4 py-3 sm:px-5">Subject</th>
                      <th className="px-2 py-3 text-center sm:px-3">Questions</th>
                      <th className="px-4 py-3 text-right sm:px-5">Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.rows.map(([part, questions, marks]) => (
                      <tr key={part} className="border-t border-line">
                        <td className="px-4 py-3 font-medium sm:px-5">{part}</td>
                        <td className="px-2 py-3 text-center tabular-nums sm:px-3">{questions}</td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums sm:px-5">{marks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <p className="text-muted">Patterns can change. Confirm in the latest official notice.</p>
        </section>
        <aside className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-lg font-bold">{item.name}</h2>
          <p className="text-muted">{item.body}</p>
          <dl className="mt-3 divide-y divide-line">
            {[["Eligibility", item.eligibility], ["Stages", item.stages]].map(([label, value]) => (
              <div key={label} className="py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-3 font-bold">Topics to revise</h3>
          <div className="mt-1 divide-y divide-line">
            {item.topics.map(([subject, list]) => (
              <details key={subject}>
                <summary className="cursor-pointer py-2.5 font-medium">{subject}</summary>
                <p className="pb-3 text-muted">{list}</p>
              </details>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
