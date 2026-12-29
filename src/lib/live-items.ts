import "server-only";
import { livePaper } from "./papers";
import { listLive } from "./store";

/** Live exams as the public pages show them, without any questions. */
export async function liveItems() {
  const live = await listLive();
  const papers = await Promise.all(live.map(livePaper));
  return live.flatMap((l, i) => {
    const paper = papers[i];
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
