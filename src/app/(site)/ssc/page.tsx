import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { exams, testCount } from "@/lib/exams";

export const metadata: Metadata = { title: "SSC exams" };

export default function SscPage() {
  return (
    <>
      <PageHead
        crumbs={[["Home", "/"], ["Exams", "/exams"]]}
        current="SSC"
        title="Which SSC exam are you preparing for?"
        text="Open an exam to see its guidelines and start practising."
      />
      <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {exams.map((exam) => (
          <li key={exam.slug} className="card relative flex flex-col p-6">
            <p className="text-sm font-semibold text-[#a83620]">{testCount(exam)} tests ready</p>
            <h2 className="mt-2 text-2xl font-bold">{exam.name}</h2>
            <p className="font-medium text-gold-dark">{exam.fullName}</p>
            <dl className="mt-4 mb-5 flex-1 space-y-3">
              <div>
                <dt className="text-sm text-muted">Posts</dt>
                <dd>{exam.posts}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">You need</dt>
                <dd>{exam.eligibility}</dd>
              </div>
            </dl>
            <Link
              href={`/ssc/${exam.slug}`}
              aria-label={`Open ${exam.name}`}
              className="btn btn-primary w-full after:absolute after:inset-0"
            >
              Open exam
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
