import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
          <Link href="/" className="shrink-0">
            <Image
              src="/images/logo.png"
              alt="PrepPulsePro home"
              width={980}
              height={230}
              priority
              className="h-11 w-auto sm:h-14"
            />
          </Link>
          <nav aria-label="Main" className="flex gap-1 text-base font-medium">
            <Link href="/ssc" className="flex min-h-11 items-center px-3 hover:text-brand">
              SSC exams
            </Link>
            <Link href="/live" className="flex min-h-11 items-center px-3 hover:text-brand">
              Live exams
            </Link>
            <Link href="/ssc" className="btn btn-primary ml-2 hidden sm:inline-flex">
              Start a test
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
