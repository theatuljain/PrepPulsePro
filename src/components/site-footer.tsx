import Image from "next/image";
import Link from "next/link";
import { exams } from "@/lib/exams";

const columns: { title: string; links: [string, string][] }[] = [
  { title: "SSC exams", links: exams.map((e) => [e.name, `/ssc/${e.slug}`]) },
  {
    title: "Practice",
    links: [["All exams", "/#exams"], ["SSC mock tests", "/ssc"], ["Live exams", "/live"]],
  },
  {
    title: "Help",
    links: [["Common questions", "/#questions"], ["CGL exam guidelines", "/ssc/cgl"]],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      {/* The pulse line from the logo, running the full width of the page */}
      <svg aria-hidden viewBox="0 0 1200 60" className="block h-10 w-full sm:h-14" preserveAspectRatio="none">
        <defs>
          <linearGradient id="pulse" x1="0" x2="1200" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3f6df2" />
            <stop offset="0.5" stopColor="#1fb4d2" />
            <stop offset="1" stopColor="#ff6a3c" />
          </linearGradient>
        </defs>
        <path
          d="M0 34H520L534 22L548 42L566 6L586 56L602 24L614 34H1200"
          fill="none"
          stroke="url(#pulse)"
          strokeWidth="3"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-6 pb-12 sm:px-6 md:grid-cols-[1.8fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="rounded-lg bg-white p-1.5">
              <Image src="/images/logo-mark.png" alt="" width={306} height={230} className="h-10 w-auto" />
            </span>
            <span className="text-2xl font-bold">PrepPulsePro</span>
          </Link>
          <p className="mt-4 max-w-xs leading-relaxed text-[#c3cee6]">
            Mock tests for government exams, on a screen that feels like exam day.
          </p>
          <Link href="/ssc" className="btn mt-5 bg-pulse-dark text-white hover:bg-white hover:text-ink">
            Start a mock test
          </Link>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-lg font-bold">{c.title}</h2>
            <ul className="mt-2">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="inline-block py-1.5 text-[#c3cee6] underline-offset-4 hover:text-white hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-5 text-sm text-[#c3cee6] sm:px-6">
          <p>© 2026 PrepPulsePro</p>
          <p>Not connected with the Staff Selection Commission. Official notices are on ssc.gov.in.</p>
        </div>
      </div>
    </footer>
  );
}
