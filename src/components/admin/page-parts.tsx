import { ChevronLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function AdminHead({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="panel p-6 text-muted">{children}</p>;
}

/** Whether students can see a row, and the reason when they cannot. */
export function Status({ on, yes = "On the website", text }: { on: boolean; yes?: string; text: string }) {
  return (
    <p className={`rounded-full px-3 py-1 text-sm font-semibold ${on ? "bg-[#e6f5ea] text-[#176b2d]" : "bg-mist text-ink"}`}>
      {on ? yes : text}
    </p>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-1 inline-flex min-h-11 items-center gap-1 font-semibold underline-offset-4 hover:underline">
      <ChevronLeft aria-hidden className="size-5" /> {children}
    </Link>
  );
}

/** A table that scrolls sideways on small screens. */
export function Table({ label, heads, children }: { label: string; heads: string[]; children: React.ReactNode }) {
  return (
    <div className="panel overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full min-w-[40rem] text-left tabular-nums [&_td]:px-5 [&_td]:py-3 [&_th]:px-5 [&_tbody_tr]:border-t [&_tbody_tr]:border-line">
        <thead className="bg-mist text-sm">
          <tr>{heads.map((h) => <th key={h} scope="col" className="py-2.5 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** The login and first account pages. */
export function EntryPage({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="dots hidden flex-col justify-end p-12 text-white lg:flex">
        <p className="max-w-md font-heading text-4xl leading-tight font-bold">Everything your students see is managed here.</p>
        <p className="mt-4 max-w-md text-lg text-white/80">Live exams, results, question reports and monthly current affairs.</p>
      </div>
      <main className="flex items-center justify-center bg-ivory px-4 py-10">
        <div className="w-full max-w-md">
          <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro" width={900} height={311} priority className="h-16 w-auto" />
          <div className="panel mt-6 p-6 sm:p-8">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="mt-2 text-muted">{text}</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
