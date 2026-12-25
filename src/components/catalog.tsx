"use client";

import { ArrowRight, FileText, Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CatalogItem } from "@/lib/catalog";

type Props = { items: CatalogItem[]; categories: string[] };

const HOME_LIMIT = 6;

function matches(item: CatalogItem, query: string) {
  const text = [item.name, item.body, item.category, item.eligibility, item.tagline].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** Home page: category tabs and a short list of exams. */
export function SeriesBrowser({ items, categories }: Props) {
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState<CatalogItem | null>(null);
  const shown =
    category === "All" ? items.slice(0, HOME_LIMIT) : items.filter((i) => i.category === category);

  return (
    <>
      <Tabs categories={categories} active={category} onPick={setCategory} />
      <ul aria-live="polite" className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((item) => (
          <li key={item.id} className="card flex flex-col p-6">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-gold-dark">{item.category}</span>
              <Status item={item} />
            </div>
            <h3 className="mt-3 text-xl font-bold">{item.name}</h3>
            <p className="mt-1 mb-5 flex-1 leading-relaxed text-muted">{item.tagline}</p>
            <button
              className="btn btn-primary w-full"
              aria-label={`View ${item.name} ${item.tests > 0 ? "test series" : "details"}`}
              onClick={() => setOpen(item)}
            >
              {item.tests > 0 ? "View test series" : "View exam details"}
            </button>
          </li>
        ))}
      </ul>
      <ExamDialog item={open} onClose={() => setOpen(null)} />
    </>
  );
}

/** Exams page: reads the header search from the address. */
export function ExamDirectory(props: Props) {
  const query = useSearchParams().get("q") ?? "";
  return <Directory key={query} {...props} initialQuery={query} />;
}

export function Directory({ items, categories, initialQuery = "" }: Props & { initialQuery?: string }) {
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState<CatalogItem | null>(null);
  const shown = items.filter(
    (i) =>
      (category === "All" || i.category === category) &&
      (status === "all" || (status === "ready") === i.tests > 0) &&
      matches(i, query.trim()),
  );

  return (
    <>
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <Tabs categories={categories} active={category} onPick={setCategory} />
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 md:flex-row md:items-center">
          <label className="relative flex-1 md:max-w-md">
            <span className="sr-only">Filter by exam, organisation or eligibility</span>
            <Search aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Exam, organisation or eligibility"
              className="field mt-0 bg-ivory pl-10"
            />
          </label>
          <label className="flex items-center gap-2 md:ml-auto">
            <span className="text-muted">Show</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="field mt-0 bg-ivory md:w-auto">
              <option value="all">All exams</option>
              <option value="ready">Tests ready</option>
              <option value="soon">Coming soon</option>
            </select>
          </label>
          <p role="status" className="font-semibold">
            {shown.length} {shown.length === 1 ? "exam" : "exams"}
          </p>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-white px-6 py-14 text-center">
          <SearchX aria-hidden className="mx-auto size-9 text-gold-dark" />
          <h2 className="mt-3 text-xl font-bold">No exam matches your search</h2>
          <p className="mt-1 text-muted">Try a shorter name, or clear the filters.</p>
          <button
            className="btn btn-primary mt-5"
            onClick={() => {
              setCategory("All");
              setStatus("all");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <li key={item.id} className="card flex flex-col p-6">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-gold-dark">{item.category}</span>
                <Status item={item} />
              </div>
              <h2 className="mt-3 text-xl font-bold">{item.name}</h2>
              <p className="text-sm font-medium text-muted">{item.body}</p>
              <p className="mt-2 mb-4 flex-1 leading-relaxed text-muted">{item.tagline}</p>
              <dl className="grid grid-cols-2 gap-2.5 text-sm">
                <Fact label="Eligibility" value={item.eligibility} />
                <Fact label="Stages" value={item.stages} />
              </dl>
              <button
                className="btn btn-primary mt-5 w-full gap-2"
                aria-label={`View ${item.name} details and topics`}
                onClick={() => setOpen(item)}
              >
                View details and topics
                <ArrowRight aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <ExamDialog item={open} onClose={() => setOpen(null)} />
    </>
  );
}

function Tabs({
  categories,
  active,
  onPick,
}: {
  categories: string[];
  active: string;
  onPick: (category: string) => void;
}) {
  return (
    <div role="group" aria-label="Exam category" className="-m-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
      {["All", ...categories].map((name) => (
        <button
          key={name}
          aria-pressed={active === name}
          onClick={() => onPick(name)}
          className={`min-h-11 shrink-0 rounded-full border px-5 font-semibold transition-colors ${
            active === name ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Status({ item }: { item: CatalogItem }) {
  return item.tests > 0 ? (
    <span className="rounded-full bg-pulse/12 px-3 py-1 font-semibold text-[#a83620]">{item.tests} tests ready</span>
  ) : (
    <span className="rounded-full bg-mist px-3 py-1 font-semibold text-muted">Coming soon</span>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-ivory p-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

const tabs = ["Overview", "Exam pattern", "Topics"] as const;

function ExamDialog({ item, onClose }: { item: CatalogItem | null; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = box.current;
    if (!item || !dialog) return;
    dialog.showModal();
    // Next keeps the old page in memory, so an open popup would block the next page.
    return () => dialog.close();
  }, [item]);

  return (
    <dialog
      ref={box}
      aria-labelledby="exam-dialog-title"
      onClose={onClose}
      onClick={(e) => e.target === box.current && box.current.close()}
      className="m-auto max-h-[90dvh] w-[min(42rem,94vw)] overflow-hidden rounded-3xl bg-white text-ink"
    >
      {item && <DialogBody key={item.id} item={item} close={() => box.current?.close()} />}
    </dialog>
  );
}

function DialogBody({ item, close }: { item: CatalogItem; close: () => void }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");

  return (
    <div className="flex max-h-[90dvh] flex-col">
      <div className="dots flex items-start justify-between gap-4 p-5 text-white sm:p-6">
        <div>
          <p className="text-sm font-semibold text-gold">
            {item.tests > 0 ? `${item.tests} tests ready` : "Tests coming soon"}
          </p>
          <h2 id="exam-dialog-title" className="mt-1 text-2xl font-extrabold">
            {item.name}
          </h2>
          <p className="text-[#d3e3df]">{item.body}</p>
        </div>
        <button
          aria-label="Close"
          onClick={close}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>

      <div role="group" aria-label="Exam details" className="flex shrink-0 gap-6 overflow-x-auto border-b border-line bg-ivory px-5 sm:px-6">
        {tabs.map((name) => (
          <button
            key={name}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={`min-h-12 shrink-0 border-b-3 font-semibold ${
              tab === name ? "border-pulse" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:min-h-80 sm:p-6">
        {tab === "Overview" && (
          <>
            <p className="leading-relaxed">{item.tagline}</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Fact label="Eligibility" value={item.eligibility} />
              <Fact label="Stages" value={item.stages} />
            </dl>
            {item.samples.length > 0 ? (
              <>
                <h3 className="mt-6 text-lg font-bold">Start with one of these</h3>
                <ul className="mt-3 space-y-2.5">
                  {item.samples.map((s) => (
                    <li key={s.href}>
                      <Link
                        href={s.href}
                        className="flex items-center gap-4 rounded-xl border border-line bg-ivory p-3.5 transition-colors hover:border-brand"
                      >
                        <FileText aria-hidden className="size-5 shrink-0 text-gold-dark" />
                        <span className="flex-1">
                          <span className="block font-semibold">{s.name}</span>
                          <span className="block text-sm text-muted">{s.info}</span>
                        </span>
                        <ArrowRight aria-hidden className="size-5 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-6 rounded-xl bg-mist p-4">
                We are preparing tests for this exam. You can read its pattern and topics here.
              </p>
            )}
          </>
        )}
        {tab === "Exam pattern" && (
          <>
            <div className="space-y-6">
              {item.patterns.map((p) => (
                <div key={p.name}>
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <div className="mt-2 overflow-hidden rounded-xl border border-line">
                    <table className="w-full text-left text-sm sm:text-base">
                      <thead className="bg-ivory">
                        <tr>
                          <th className="p-3">Subject</th>
                          <th className="px-2 py-3 sm:px-3 text-center">Questions</th>
                          <th className="px-2 py-3 sm:px-3 text-right">Marks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.rows.map(([part, questions, marks]) => (
                          <tr key={part} className="border-t border-line">
                            <td className="p-3">{part}</td>
                            <td className="px-2 py-3 sm:px-3 text-center tabular-nums">{questions}</td>
                            <td className="px-2 py-3 sm:px-3 text-right font-semibold tabular-nums">{marks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">Patterns can change. Confirm in the latest official notice.</p>
          </>
        )}
        {tab === "Topics" && (
          <dl className="space-y-3">
            {item.topics.map(([subject, list]) => (
              <div key={subject} className="rounded-xl border border-line bg-ivory p-4">
                <dt className="font-bold">{subject}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{list}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="flex gap-3 border-t border-line bg-ivory p-4 sm:px-6">
        <Link href={item.href ?? "/ssc"} className="btn btn-pulse flex-1">
          {item.href ? `See all ${item.name} tests` : "Try SSC tests"}
        </Link>
        <button onClick={close} className="btn btn-plain">
          Close
        </button>
      </div>
    </div>
  );
}
