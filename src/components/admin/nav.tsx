"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icon = {
  dashboard: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  live: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2",
  results: "M5 20v-7M12 20V4M19 20v-10",
  reports: "M5 21V4h13l-3 4.5L18 13H5",
  affairs: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
};

const groups: { title: string; links: [string, string, keyof typeof icon][] }[] = [
  { title: "Overview", links: [["Dashboard", "/admin", "dashboard"]] },
  {
    title: "Exams",
    links: [["Live exams", "/admin/live", "live"], ["Results", "/admin/results", "results"]],
  },
  { title: "Study material", links: [["Current affairs", "/admin/current-affairs", "affairs"]] },
  { title: "Questions", links: [["Question reports", "/admin/reports", "reports"]] },
  { title: "Settings", links: [["Admin login", "/admin/account", "account"]] },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto md:block md:space-y-6">
      {groups.map((g) => (
        <div key={g.title} className="flex shrink-0 gap-1 md:block">
          <h2 className="hidden px-3 pb-1 text-sm text-muted md:block">{g.title}</h2>
          {g.links.map(([label, href, name]) => {
            const active = href === "/admin" ? path === href : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 font-medium ${
                  active ? "bg-brand text-white" : "hover:bg-white"
                }`}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={icon[name]} />
                </svg>
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
