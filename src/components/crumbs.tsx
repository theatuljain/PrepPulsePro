import Link from "next/link";

export function Crumbs({ items, current }: { items: [string, string][]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-[#c4d8d3]">
      <ol className="flex flex-wrap gap-x-2">
        {items.map(([label, href]) => (
          <li key={href} className="flex gap-x-2">
            <Link href={href} className="underline-offset-4 hover:text-white hover:underline">
              {label}
            </Link>
            <span aria-hidden>/</span>
          </li>
        ))}
        <li aria-current="page" className="font-semibold text-gold">{current}</li>
      </ol>
    </nav>
  );
}
