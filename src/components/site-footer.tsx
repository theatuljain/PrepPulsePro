import Image from "next/image";
import Link from "next/link";
import { chooseHref } from "@/lib/catalog";
import type { CategoryRow } from "@/lib/exams";

const notice = "Not connected with SSC, RRB, IBPS or any other exam body. Check official notices on their websites.";

/** Full footer, for the home page. */
export function SiteFooter({ categories }: { categories: CategoryRow[] }) {
  const groups: { title: string; links: [string, string][] }[] = [
    { title: "Exams", links: categories.map((c) => [c.name, chooseHref(c.slug)]) },
    {
      title: "Practice",
      links: [["Live exams", "/live"], ["Free mock", "/free-mock"], ["Current affairs", "/current-affairs"]],
    },
  ];
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col gap-8 py-10 lg:flex-row lg:justify-between lg:gap-16">
          <div className="shrink-0">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="rounded-lg bg-white p-1.5">
                <Image src="/images/preppulsepro-mark.png" alt="" width={256} height={240} className="h-10 w-auto" />
              </span>
              <span className="font-heading text-2xl font-bold">PrepPulsePro</span>
            </Link>
            <p className="mt-3 max-w-xs text-[#c4d8d3]">Free mock tests for government exams.</p>
          </div>
          <div className="space-y-5 lg:space-y-3">
            {groups.map(({ title, links }) => (
              <nav key={title} aria-label={title} className="gap-6 sm:flex">
                <h2 className="w-20 shrink-0 font-bold sm:py-1.5">{title}</h2>
                <ul className="flex flex-wrap gap-x-6">
                  {links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="inline-block py-1.5 text-[#c4d8d3] underline-offset-4 hover:text-white hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-white/15 py-4 text-sm text-[#c4d8d3]">
          <p>© 2026 PrepPulsePro</p>
          <p>{notice}</p>
        </div>
      </div>
    </footer>
  );
}

/** One line, for the pages with the sidebar. */
export function SlimFooter() {
  return (
    <footer className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line px-4 py-4 text-sm text-muted sm:px-8">
      <p>© 2026 PrepPulsePro</p>
      <p>{notice}</p>
    </footer>
  );
}
