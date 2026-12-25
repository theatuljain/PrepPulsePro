import Link from "next/link";

export function Crumbs({ items, current }: { items: [string, string][]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-x-2">
        {items.map(([label, href]) => (
          <li key={href} className="flex gap-x-2">
            <Link href={href} className="underline underline-offset-4 hover:text-brand">
              {label}
            </Link>
            <span aria-hidden>/</span>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
