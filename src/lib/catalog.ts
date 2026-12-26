import { exams, subjects, testCount, topics } from "./exams";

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
export const chooseHref = (name: string) => `${categoryHref(name)}${name === "SSC" ? "?choose=1" : ""}`;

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

export type CatalogItem = {
  id: string;
  name: string;
  body: string;
  category: string;
  tagline: string;
  eligibility: string;
  stages: string;
  /** Tests a student can take today. 0 means the exam is coming soon. */
  tests: number;
  href: string;
  /** Rows are subject, questions, marks. */
  patterns: { name: string; rows: [string, string, string][] }[];
  topics: [string, string][];
};

const ready: CatalogItem[] = exams.map((exam) => ({
  id: exam.slug,
  name: exam.name,
  body: "Staff Selection Commission",
  category: "SSC",
  tagline: `${exam.fullName}. Posts: ${exam.posts}.`,
  eligibility: exam.eligibility,
  stages: exam.stages.map((s) => s.name).join(" + "),
  tests: testCount(exam),
  href: `/exams/ssc?exam=${exam.slug}`,
  patterns: exam.stages.map((s) => ({
    name: `${s.name} (${s.official})`,
    rows: s.pattern.map((r) => [
      r.qualifying ? `${r.part} (qualifying)` : r.part,
      r.questions,
      r.marks || "–",
    ]),
  })),
  topics: [...new Set(exam.stages.flatMap((s) => s.subjects))].map((key) => [
    subjects[key],
    topics[key].join(", "),
  ]),
}));

type Soon = Omit<CatalogItem, "tests" | "href" | "patterns"> & {
  paper: string;
  rows: [string, number, number][];
};

const soon: Soon[] = [
  {
    id: "rrb-ntpc",
    name: "RRB NTPC",
    body: "Railway Recruitment Board",
    category: "Railways",
    tagline: "Station Master, Goods Train Manager, Senior Clerk and Junior Clerk posts.",
    eligibility: "Graduate or 12th pass",
    stages: "CBT 1 + CBT 2 + Skill test",
    paper: "CBT 1",
    rows: [
      ["General Awareness", 40, 40],
      ["Mathematics", 30, 30],
      ["General Intelligence & Reasoning", 30, 30],
    ],
    topics: [
      ["Mathematics", "Decimals, fractions, LCM and HCF, ratio, mensuration, time and distance, elementary statistics"],
      ["Reasoning", "Analogies, relationships, syllogism, jumbling, data sufficiency, statement and conclusion"],
      ["General Awareness", "Current events, Indian Railways, science and technology, polity, history, environment"],
    ],
  },
  {
    id: "rrb-group-d",
    name: "RRB Group D",
    body: "Railway Recruitment Board",
    category: "Railways",
    tagline: "Level 1 posts such as Track Maintainer, Helper, Assistant and Pointsman.",
    eligibility: "10th pass or ITI",
    stages: "CBT + Physical test",
    paper: "CBT",
    rows: [
      ["General Science", 25, 25],
      ["Mathematics", 25, 25],
      ["General Intelligence & Reasoning", 30, 30],
      ["General Awareness & Current Affairs", 20, 20],
    ],
    topics: [
      ["General Science", "Class 10 physics, chemistry and life sciences"],
      ["Mathematics", "BODMAS, percentages, pipes and cisterns, square root, ages, geometry"],
      ["Reasoning", "Direction sense, calendar and clock, classification, decision making"],
    ],
  },
  {
    id: "ibps-po",
    name: "IBPS PO",
    body: "Institute of Banking Personnel Selection",
    category: "Banking",
    tagline: "Probationary Officer and Management Trainee posts in public sector banks.",
    eligibility: "Any graduate",
    stages: "Prelims + Mains + Interview",
    paper: "Prelims",
    rows: [
      ["English Language", 30, 30],
      ["Quantitative Aptitude", 35, 30],
      ["Reasoning Ability", 35, 40],
    ],
    topics: [
      ["Reasoning Ability", "Puzzles, seating arrangement, inequalities, syllogism, input-output, blood relations"],
      ["Quantitative Aptitude", "Data interpretation, simplification, quadratic equations, number series"],
      ["English Language", "Reading comprehension, para-jumbles, fillers, error detection, sentence improvement"],
    ],
  },
  {
    id: "sbi-clerk",
    name: "SBI Clerk",
    body: "State Bank of India",
    category: "Banking",
    tagline: "Junior Associate posts in customer support and sales at SBI branches.",
    eligibility: "Any graduate",
    stages: "Prelims + Mains + Language test",
    paper: "Prelims",
    rows: [
      ["English Language", 30, 30],
      ["Numerical Ability", 35, 35],
      ["Reasoning Ability", 35, 35],
    ],
    topics: [
      ["Numerical Ability", "Approximation, arithmetic word problems, number series, data interpretation"],
      ["Reasoning Ability", "Floor and box puzzles, order and ranking, alphanumeric series, coding and decoding"],
      ["English Language", "Grammar rules, vocabulary, cloze passage, word swap, phrase replacement"],
    ],
  },
  {
    id: "upsc-cse",
    name: "UPSC CSE",
    body: "Union Public Service Commission",
    category: "UPSC",
    tagline: "Civil Services Examination for IAS, IPS, IFS, IRS and other central services.",
    eligibility: "Any graduate",
    stages: "Prelims + Mains + Interview",
    paper: "Prelims",
    rows: [
      ["General Studies Paper 1", 100, 200],
      ["General Studies Paper 2 (CSAT, qualifying)", 80, 200],
    ],
    topics: [
      ["General Studies Paper 1", "Polity, modern history, geography, economy, environment and ecology, current affairs"],
      ["CSAT", "Reading comprehension, logical reasoning, basic numeracy, data interpretation"],
    ],
  },
  {
    id: "ctet",
    name: "CTET",
    body: "Central Board of Secondary Education",
    category: "Teaching",
    tagline: "Eligibility test for teachers of Classes 1 to 5 and Classes 6 to 8.",
    eligibility: "D.El.Ed or B.Ed",
    stages: "Paper 1 + Paper 2",
    paper: "Each paper",
    rows: [
      ["Child Development & Pedagogy", 30, 30],
      ["Language 1", 30, 30],
      ["Language 2", 30, 30],
      ["Maths & EVS, or Science / Social Studies", 60, 60],
    ],
    topics: [
      ["Child Development", "Piaget, Vygotsky and Kohlberg, inclusive education, learning and pedagogy"],
      ["Maths and EVS", "NCERT themes, number concepts, problem solving, teaching methods"],
      ["Languages", "Unseen passages, language acquisition, teaching methods"],
    ],
  },
  {
    id: "nda",
    name: "NDA",
    body: "Union Public Service Commission",
    category: "Defence",
    tagline: "Entry to the National Defence Academy and Naval Academy as an officer cadet.",
    eligibility: "12th pass or appearing",
    stages: "Written exam + SSB interview",
    paper: "Written exam",
    rows: [
      ["Mathematics", 120, 300],
      ["General Ability Test", 150, 600],
    ],
    topics: [
      ["Mathematics", "Algebra, matrices, trigonometry, analytical geometry, calculus, probability"],
      ["General Ability Test", "English, physics, chemistry, general science, history, geography, current events"],
    ],
  },
  {
    id: "afcat",
    name: "AFCAT",
    body: "Indian Air Force",
    category: "Defence",
    tagline: "Common Admission Test for officers in the Flying Branch and Ground Duty.",
    eligibility: "Graduate",
    stages: "Online test + AFSB",
    paper: "Online test",
    rows: [["General Awareness, Verbal, Numerical, Reasoning & Military Aptitude", 100, 300]],
    topics: [
      ["Verbal Ability", "Comprehension, error detection, sentence completion, synonyms, idioms"],
      ["Numerical Ability", "Decimals, time and work, average, profit and loss, ratio"],
      ["Reasoning", "Odd one out, analogy, Venn diagrams, spatial ability, pattern completion"],
    ],
  },
  {
    id: "upsssc-pet",
    name: "UPSSSC PET",
    body: "UP Subordinate Services Selection Commission",
    category: "State Govt",
    tagline: "Preliminary test needed for many Group C posts in Uttar Pradesh.",
    eligibility: "10th pass",
    stages: "One written exam",
    paper: "Written exam",
    rows: [
      ["History, Geography, Polity, Economy, Science & Current Affairs", 50, 50],
      ["Hindi & English", 20, 20],
      ["Maths, Reasoning, Graphs & Tables", 30, 30],
    ],
    topics: [
      ["Graphs and tables", "Bar, line, pie and table based questions"],
      ["General Knowledge", "National movement, constitution, geography, Uttar Pradesh facts"],
      ["Language and Maths", "Unseen passages, synonyms, antonyms, percentages, averages"],
    ],
  },
  {
    id: "up-police",
    name: "UP Police Constable",
    body: "UP Police Recruitment and Promotion Board",
    category: "Police",
    tagline: "Constable posts in Civil Police and the Provincial Armed Constabulary.",
    eligibility: "12th pass",
    stages: "Written exam + Physical test",
    paper: "Written exam",
    rows: [
      ["General Knowledge", 38, 76],
      ["General Hindi", 37, 74],
      ["Numerical & Mental Ability", 38, 76],
      ["Mental Aptitude, IQ & Reasoning", 37, 74],
    ],
    topics: [
      ["General Knowledge", "Uttar Pradesh history and culture, police administration, constitution, current affairs"],
      ["General Hindi", "Varnamala, tatsam and tadbhav, samas, sandhi, ras, alankar, muhavare"],
      ["Maths and Reasoning", "Number system, percentage, data interpretation, direction sense, blood relations"],
    ],
  },
];

export const catalog: CatalogItem[] = [
  ...ready,
  ...soon.map(({ paper, rows, ...item }) => ({
    ...item,
    tests: 0,
    href: `${categoryHref(item.category)}?exam=${item.id}`,
    patterns: [
      { name: paper, rows: rows.map(([a, b, c]): [string, string, string] => [a, `${b}`, `${c}`]) },
    ],
  })),
];

