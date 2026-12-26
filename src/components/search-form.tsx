import { Search } from "lucide-react";
import Form from "next/form";

export function SearchForm({ className = "" }: { className?: string }) {
  return (
    <Form action="/exams" role="search" className={`relative w-full ${className}`}>
      <Search aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        name="q"
        aria-label="Search exams"
        placeholder="Search exams"
        className="min-h-11 w-full rounded-full border border-[#8b9592] bg-white pr-4 pl-10"
      />
    </Form>
  );
}
