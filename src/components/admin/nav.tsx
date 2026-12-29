"use client";

import {
  BookOpen, CalendarClock, ChartColumn, ClipboardList, FileSpreadsheet, Flag, FolderTree, GraduationCap, LayoutDashboard, LibraryBig, Menu, Newspaper, Trophy, UserRoundCog, Users, X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

const groups: { title: string; links: [string, string, LucideIcon][] }[] = [
  { title: "Overview", links: [["Dashboard", "/admin", LayoutDashboard]] },
  {
    title: "Exam setup",
    links: [
      ["Categories", "/admin/categories", FolderTree],
      ["Exams", "/admin/exams", GraduationCap],
      ["Subjects", "/admin/subjects", BookOpen],
    ],
  },
  {
    title: "Tests",
    links: [
      ["Question papers", "/admin/papers", FileSpreadsheet],
      ["Live exams", "/admin/live", CalendarClock],
      ["Practice tests", "/admin/tests", ClipboardList],
      ["Question bank", "/admin/questions", LibraryBig],
    ],
  },
  {
    title: "Students",
    links: [
      ["Students", "/admin/students", Users],
      ["Live results", "/admin/results", Trophy],
      ["Practice scores", "/admin/scores", ChartColumn],
      ["Question reports", "/admin/reports", Flag],
    ],
  },
  { title: "Study material", links: [["Current affairs", "/admin/current-affairs", Newspaper]] },
  { title: "Settings", links: [["My account", "/admin/account", UserRoundCog]] },
];

/** The side menu. On small screens the same menu opens from a button. */
export function AdminNav({ footer }: { footer: React.ReactNode }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const list = (
    <>
      <nav aria-label="Admin" className="flex-1 space-y-4 overflow-y-auto px-3 py-4 [scrollbar-color:rgb(255_255_255/0.3)_transparent] [scrollbar-width:thin]">
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="px-3 pb-1.5 font-sans text-sm text-white/65">{g.title}</h2>
            <ul className="space-y-0.5">
              {g.links.map(([label, href, Icon]) => {
                const active = href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => menu.current?.close()}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${
                        active ? "bg-white text-ink" : "text-white hover:bg-white/10"
                      }`}
                    >
                      <Icon aria-hidden className={`size-5 shrink-0 ${active ? "text-pulse" : "text-gold"}`} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/15 p-3 text-white">{footer}</div>
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Logo />
        <button type="button" onClick={() => menu.current?.showModal()} className="btn btn-plain gap-2 px-4">
          <Menu aria-hidden className="size-5" /> Menu
        </button>
      </div>
      <dialog
        ref={menu}
        aria-label="Admin menu"
        onClick={(e) => e.target === e.currentTarget && menu.current?.close()}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-ink"
      >
        <div className="flex h-full flex-col">
          <button type="button" onClick={() => menu.current?.close()} className="flex min-h-14 items-center gap-3 border-b border-white/15 px-6 font-semibold text-white">
            <X aria-hidden className="size-5" /> Close menu
          </button>
          {list}
        </div>
      </dialog>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-ink lg:flex">
        <div className="m-3 mb-0 rounded-xl bg-white px-4 py-3"><Logo /></div>
        {list}
      </aside>
    </>
  );
}

function Logo() {
  return (
    <Link href="/admin" className="block w-fit">
      <Image src="/images/preppulsepro-logo.png" alt="PrepPulsePro admin" width={900} height={311} priority className="h-11 w-auto lg:h-14" />
    </Link>
  );
}
