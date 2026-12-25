"use client";

import {
  BookOpen,
  Building2,
  GraduationCap,
  Landmark,
  Scale,
  Shield,
  ShieldCheck,
  TrainFront,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Card = { name: string; detail: string; href?: string };

const others = [
  {
    name: "Railways",
    icon: TrainFront,
    exams: [
      ["RRB NTPC", "Station Master, Clerk, Goods Train Manager"],
      ["RRB Group D", "Track Maintainer, Helper, Pointsman"],
      ["RRB ALP", "Assistant Loco Pilot"],
      ["RRB JE", "Junior Engineer"],
    ],
  },
  {
    name: "Banking",
    icon: Landmark,
    exams: [
      ["IBPS PO", "Probationary Officer"],
      ["IBPS Clerk", "Customer Service Associate"],
      ["SBI PO", "Probationary Officer"],
      ["SBI Clerk", "Junior Associate"],
    ],
  },
  {
    name: "UPSC",
    icon: Scale,
    exams: [
      ["Civil Services", "IAS, IPS, IFS and other services"],
      ["EPFO", "Enforcement Officer, Accounts Officer"],
    ],
  },
  {
    name: "Teaching",
    icon: GraduationCap,
    exams: [
      ["CTET", "Central Teacher Eligibility Test"],
      ["UPTET", "Uttar Pradesh Teacher Eligibility Test"],
    ],
  },
  {
    name: "Defence",
    icon: Shield,
    exams: [
      ["NDA", "National Defence Academy"],
      ["CDS", "Combined Defence Services"],
      ["AFCAT", "Air Force Common Admission Test"],
    ],
  },
  {
    name: "State exams",
    icon: Building2,
    exams: [
      ["UPSSSC PET", "Preliminary Eligibility Test"],
      ["UPPSC", "Uttar Pradesh state services"],
      ["BPSC", "Bihar state services"],
    ],
  },
  {
    name: "Police",
    icon: ShieldCheck,
    exams: [
      ["UP Police", "Constable"],
      ["Bihar Police", "Constable"],
    ],
  },
];

export function ExamBrowser({ ssc }: { ssc: Card[] }) {
  const categories: { name: string; icon: typeof BookOpen; cards: Card[] }[] = [
    { name: "SSC", icon: BookOpen, cards: ssc },
    ...others.map((o) => ({
      name: o.name,
      icon: o.icon,
      cards: o.exams.map(([name, detail]) => ({ name, detail })),
    })),
  ];
  const [active, setActive] = useState("SSC");
  const { cards } = categories.find((c) => c.name === active)!;

  return (
    <>
      <div role="group" aria-label="Exam category" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {categories.map(({ name, icon: Icon }) => (
          <button
            key={name}
            aria-pressed={active === name}
            onClick={() => setActive(name)}
            className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border-2 px-2 font-semibold transition-colors ${
              active === name
                ? "border-brand bg-brand text-white"
                : "border-line bg-white hover:border-brand"
            }`}
          >
            <Icon aria-hidden className="size-7" strokeWidth={1.75} />
            {name}
          </button>
        ))}
      </div>
      <ul aria-live="polite" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <li
            key={card.name}
            className={`relative flex flex-col rounded-lg border border-line p-5 ${
              card.href ? "bg-white hover:border-brand" : "bg-mist"
            }`}
          >
            <h3 className="text-xl font-bold">{card.name}</h3>
            <p className="mt-1 mb-4 flex-1 text-muted">{card.detail}</p>
            {card.href ? (
              <Link
                href={card.href}
                aria-label={`View ${card.name} tests`}
                className="font-semibold text-brand underline underline-offset-4 after:absolute after:inset-0"
              >
                View tests
              </Link>
            ) : (
              <p className="font-semibold text-muted">Coming soon</p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
