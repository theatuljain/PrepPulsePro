import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20">
      <h1 className="text-3xl font-bold">This page does not exist</h1>
      <p className="mt-2 text-lg text-muted">The link may be old, or the live exam may have been removed.</p>
      <Link href="/exams/ssc" className="btn btn-primary mt-6">
        See SSC exams
      </Link>
    </main>
  );
}
