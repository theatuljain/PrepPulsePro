import Image from "next/image";
import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { SiteFooter } from "@/components/site-footer";
import { NavLinks } from "@/components/site-nav";

/** The home page has a normal top bar. The inner pages use the sidebar. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ivory pb-16 lg:pb-0">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 sm:px-8 lg:gap-6">
          <Link href="/" className="shrink-0">
            <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro home" width={900} height={311} priority className="h-12 w-auto lg:h-14" />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks place="top" />
          </nav>
          <SearchForm className="ml-auto max-w-md lg:max-w-64" />
          <Link href="/exams/ssc" className="btn btn-pulse hidden shrink-0 xl:inline-flex">
            Start free
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white lg:hidden">
        <NavLinks place="bottom" />
      </nav>
    </div>
  );
}
