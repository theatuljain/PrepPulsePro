import { exams, testCount } from "./exams";

export const categories = [
  "SSC",
  "Railways",
  "Banking",
  "UPSC",
  "Teaching",
  "Defence",
  "State Govt",
  "Police",
];

const slugs: Record<string, string> = { Railways: "railway", "State Govt": "state-govt" };

export const categorySlug = (name: string) => slugs[name] ?? name.toLowerCase();
export const categoryHref = (name: string) => `/exams/${categorySlug(name)}`;
/** Always asks for the exam, even when this browser remembers one. */
export const chooseHref = (name: string) => `${categoryHref(name)}?choose=1`;

export const categoryAbout: Record<string, string> = {
  SSC: "Staff Selection Commission exams for central government posts",
  Railways: "Railway Recruitment Board exams",
  Banking: "Officer and clerk exams for public sector banks",
  UPSC: "Civil Services exam for IAS, IPS and other services",
  Teaching: "Eligibility tests for school teachers",
  Defence: "Officer entry to the Army, Navy and Air Force",
  "State Govt": "Exams for state government posts",
  Police: "Constable recruitment for state police",
};

export const findCategory = (slug: string) => categories.find((name) => categorySlug(name) === slug);

/** Railways is the category, but one exam is a Railway exam. */
export const categoryLabel = (name: string) => (name === "Railways" ? "Railway" : name);

export type CatalogItem = {
  id: string;
  name: string;
  body: string;
  category: string;
  tagline: string;
  eligibility: string;
  tests: number;
  href: string;
};

export const catalog: CatalogItem[] = exams.map((exam) => ({
  id: exam.slug,
  name: exam.name,
  body: exam.body,
  category: exam.category,
  tagline: `${exam.fullName}. Posts: ${exam.posts}.`,
  eligibility: exam.eligibility,
  tests: testCount(exam),
  href: `${categoryHref(exam.category)}?exam=${exam.slug}`,
}));
