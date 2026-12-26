import "server-only";
import { livePaper } from "./papers";
import { readDb } from "./store";

/** Live exams as the public pages show them, without any questions. */
export async function liveItems() {
  const { live } = await readDb();
  return live.flatMap((l) => {
    const paper = livePaper(l);
    return paper
      ? [{
          id: l.id,
          title: l.title,
          exam: l.exam,
          stage: l.stage,
          subtitle: paper.meta.subtitle,
          startAt: l.startAt,
          endAt: l.endAt,
          minutes: l.minutes,
          questions: paper.meta.sections.reduce((t, s) => t + s.count, 0),
        }]
      : [];
  });
}

export type LiveItem = Awaited<ReturnType<typeof liveItems>>[number];
