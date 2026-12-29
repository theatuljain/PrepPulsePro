import { House } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CatalogProvider } from "@/components/catalog-context";
import { SearchForm } from "@/components/search-form";
import { SlimFooter } from "@/components/site-footer";
import { NavLinks, SiteNav } from "@/components/site-nav";
import { getShown } from "@/lib/catalog-data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const catalog = await getShown();
  return (
    <div className="min-h-dvh bg-ivory lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r border-line bg-white p-4 lg:flex">
        <Link href="/" className="mx-auto mb-5">
          <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro home" width={900} height={311} priority className="h-auto w-48" />
        </Link>
        <nav aria-label="Main">
          <Suspense fallback={<NavLinks place="side" />}>
            <SiteNav place="side" />
          </Suspense>
        </nav>
      </aside>

      <div className="flex min-h-dvh flex-col pb-16 lg:pb-0">
        <header className="sticky top-0 z-20 border-b border-line bg-ivory">
          <div className="flex items-center gap-4 px-4 py-2 sm:px-8">
            <Link href="/" className="shrink-0 lg:hidden">
              <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro home" width={900} height={311} priority className="h-12 w-auto" />
            </Link>
            <SearchForm className="ml-auto max-w-md lg:ml-0" />
            <Link
              href="/"
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white font-semibold transition-colors hover:border-brand sm:px-5 lg:ml-auto"
            >
              <House aria-hidden className="size-5" />
              <span className="sr-only sm:not-sr-only">Home</span>
            </Link>
          </div>
        </header>
        <main className="flex-1">
          <CatalogProvider value={catalog}>{children}</CatalogProvider>
        </main>
        <SlimFooter />
      </div>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white lg:hidden">
        <Suspense fallback={<NavLinks place="bottom" />}>
          <SiteNav place="bottom" />
        </Suspense>
      </nav>
    </div>
  );
}
