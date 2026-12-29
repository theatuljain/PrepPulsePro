"use client";

import { Bookmark, BookmarkCheck, CalendarClock, ChartColumn, ClipboardCheck, GraduationCap, LayoutDashboard, Newspaper, RotateCcw, UserRound, UserRoundCog, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { loginOpen } from "@/lib/site";

type NavLink = { label: string; href: string; icon: LucideIcon; paths: string[] };

const links: NavLink[] = [
  { label: "Exams", href: "/exams", icon: GraduationCap, paths: ["/exams"] },
  { label: "Live exams", href: "/live", icon: CalendarClock, paths: ["/live"] },
  { label: "Free mock", href: "/free-mock", icon: ClipboardCheck, paths: ["/free-mock"] },
  { label: "Current affairs", href: "/current-affairs", icon: Newspaper, paths: ["/current-affairs"] },
];

const mine: NavLink[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, paths: ["/dashboard"] },
  { label: "My reports", href: "/reports", icon: ChartColumn, paths: ["/reports", "/analysis"] },
  { label: "Saved tests", href: "/saved-tests", icon: BookmarkCheck, paths: ["/saved-tests"] },
  { label: "Saved questions", href: "/saved", icon: Bookmark, paths: ["/saved"] },
  // These two need an account.
  ...(loginOpen
    ? [
        { label: "My mistakes", href: "/mistakes", icon: RotateCcw, paths: ["/mistakes"] },
        { label: "Profile", href: "/profile", icon: UserRoundCog, paths: ["/profile"] },
      ]
    : []),
];

/** Small screens have room for one more tab, so these pages share it. */
const mySpace: NavLink = {
  label: "My space", href: "/dashboard", icon: UserRound, paths: mine.flatMap((l) => l.paths),
};

type Place = "side" | "bottom" | "top";

const lists: Record<Place, string> = { side: "space-y-1.5", bottom: "grid grid-cols-5", top: "flex gap-1" };

export function SiteNav({ place }: { place: Place }) {
  return <NavLinks place={place} path={usePathname()} />;
}

/** Without a path no link is marked, which is what shows while the address is still loading. */
export function NavLinks({ place, path = "" }: { place: Place; path?: string }) {
  if (place !== "side") return <List place={place} path={path} items={[...links, mySpace]} />;
  return (
    <>
      <List place={place} path={path} items={links} />
      <h2 className="mt-6 mb-1.5 border-t border-line px-4 pt-5 text-sm text-muted">My space</h2>
      <List place={place} path={path} items={mine} />
    </>
  );
}

function List({ place, path, items }: { place: Place; path: string; items: NavLink[] }) {
  const side = place === "side";
  return (
    <ul className={lists[place]}>
      {items.map(({ label, href, icon: Icon, paths }) => {
        const active = paths.some((p) => path === p || path.startsWith(`${p}/`));
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={
                place === "top"
                  ? "flex min-h-11 items-center rounded-lg px-3 whitespace-nowrap font-semibold transition-colors hover:bg-mist"
                  : side
                  ? `flex min-h-12 items-center gap-3 rounded-xl px-4 font-semibold transition-colors ${
                      active ? "bg-brand text-white" : "hover:bg-mist"
                    }`
                  : `flex min-h-16 flex-col items-center justify-center gap-1 border-t-3 px-1 text-center text-xs font-semibold ${
                      active ? "border-pulse" : "border-transparent text-muted"
                    }`
              }
            >
              {place !== "top" && (
                <Icon aria-hidden className={`size-5 shrink-0 ${side && active ? "text-gold" : ""}`} />
              )}
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Switches between the My space pages where the sidebar is hidden. */
export function SpaceTabs({ active }: { active: string }) {
  return (
    <nav aria-label="My space" className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 [scrollbar-width:thin] lg:hidden">
      {mine.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === active ? "page" : undefined}
          className={`flex min-h-11 shrink-0 items-center rounded-lg px-3.5 font-semibold whitespace-nowrap ${
            href === active ? "bg-brand text-white" : ""
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
