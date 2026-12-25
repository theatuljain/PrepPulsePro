import { Search } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

const links = [
  ["Exams", "/exams"],
  ["SSC tests", "/ssc"],
  ["Live exams", "/live"],
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <header className="sticky top-0 z-30 border-b border-line bg-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 py-2 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            {/* Multiply hides the white box around the logo on the cream header */}
            <Image
              src="/images/logo.png"
              alt="PrepPulsePro home"
              width={980}
              height={230}
              priority
              className="h-11 w-auto mix-blend-multiply sm:h-12"
            />
          </Link>
          <nav aria-label="Main" className="order-last flex w-full gap-1 font-medium md:order-none md:w-auto">
            {links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="flex min-h-11 items-center px-3 underline-offset-8 first:pl-0 hover:underline md:first:pl-3"
              >
                {label}
              </Link>
            ))}
          </nav>
          <Form action="/exams" role="search" className="relative ml-auto hidden w-full max-w-60 lg:block">
            <Search aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              aria-label="Search exams"
              placeholder="Search exams"
              className="min-h-11 w-full rounded-full border border-[#8b9592] bg-white pr-4 pl-10"
            />
          </Form>
          <Link href="/ssc" className="btn btn-pulse ml-auto rounded-full lg:ml-0">
            Start free
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
