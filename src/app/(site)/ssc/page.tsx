import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { exams } from "@/lib/exams";

export const metadata: Metadata = { title: "SSC exams" };

export default function SscPage() {
  return (
    <>
      <PageHead
        crumbs={[["Home", "/"]]}
        current="SSC exams"
        title="Which SSC exam are you preparing for?"
        text="Open an exam to see its guidelines and start practising."
      />
      <ul className="mx-auto grid max-w-6xl px-4 py-10 sm:px-6 gap-4 md:grid-cols-2">
        {exams.map((exam) => (
          <li key={exam.slug}>
            <Link
              href={`/ssc/${exam.slug}`}
              className="block h-full rounded-xl border-2 border-line p-6 transition-colors hover:border-brand"
            >
              <h2 className="text-2xl font-bold">{exam.name}</h2>
              <p className="font-medium text-teal">{exam.fullName}</p>
              <dl className="mt-4 space-y-2 text-base">
                <div>
                  <dt className="text-sm text-muted">Posts</dt>
                  <dd>{exam.posts}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">You need</dt>
                  <dd>{exam.eligibility}</dd>
                </div>
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
