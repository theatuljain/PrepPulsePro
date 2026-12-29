"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { startTest } from "@/app/actions";
import type { Lang, PaperMeta, Result, TestRef } from "@/types";
import { Instructions, type Schedule } from "./instructions";
import { Runner } from "./runner";
import { syncAccount, useAccount } from "../account";
import { changeStored } from "../stored";
import { loadSession, num, pathFor, placeOf, saveSession, type Session } from "./session";
import { SscRunner } from "./ssc-runner";

type Props = { testRef: TestRef; meta: PaperMeta; schedule?: Schedule };

const never = () => () => {};

export function TestRoom(props: Props) {
  // Saved progress lives in the browser, so wait for it before drawing the room.
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  return inBrowser ? <Room {...props} /> : <p className="p-8 text-lg">Opening the test…</p>;
}

/** Every attempt is kept for My reports, also when the same test is taken again. */
function addToHistory(test: TestRef, { run, paper, deadline, totalMs, skippedMs = 0 }: Session, result: Result) {
  const { score, max, correct, wrong, unattempted, sections } = result;
  const total = totalMs ?? paper.minutes * 60_000;
  const at = Date.now();
  const record = {
    test, title: paper.title, ...placeOf(test, paper),
    score, max, correct, wrong, unattempted, sections,
    usedMs: Math.min(Math.max(total - skippedMs - (deadline - at), 0), total), at, id: run,
  };
  changeStored("ppp:history", (list) => [record, ...list].slice(0, 300));
}

function Room({ testRef, meta, schedule }: Props) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(() => loadSession(testRef));
  const [leaving, setLeaving] = useState(false);
  const result = session?.result;
  const account = useAccount();

  // Next can bring this page back from memory when the student returns to it.
  useEffect(() => () => setLeaving(false), []);

  const update = (next: Session | null) => {
    if (next?.result && !result) addToHistory(testRef, next, next.result);
    saveSession(testRef, next);
    setSession(next);
    if (next?.result) {
      setLeaving(true);
      router.replace(pathFor("analysis", testRef));
    }
  };

  async function begin(name: string, lang: Lang) {
    const res = await startTest(testRef, name);
    if (!res.ok) return res.error;
    // The free test without a login is used now, and the other tests need to know.
    if (!account?.student) void syncAccount();
    const first = res.paper.paper[0].questions[0].id;
    update({
      name: account?.student?.name ?? name,
      run: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      lang,
      // Keeping the id replaces the old score of this student in the ranking.
      attemptId: res.attemptId ?? session?.attemptId,
      paper: res.paper,
      deadline: Date.now() + res.remaining,
      totalMs: res.remaining,
      current: 0,
      answers: {},
      marked: {},
      visited: { [first]: true },
    });
    return null;
  }

  if (leaving) return <p role="status" className="p-8 text-lg">Opening your result…</p>;
  if (session && !result) {
    const { screen } = session.paper;
    return screen === "ssc" ? (
      <SscRunner testRef={testRef} session={session} onChange={update} />
    ) : (
      <Runner skin={screen} testRef={testRef} session={session} onChange={update} />
    );
  }
  return (
    <Instructions
      testRef={testRef}
      meta={meta}
      schedule={schedule}
      onBegin={begin}
      initialName={session?.name}
      initialLang={session?.lang}
      last={
        result && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-mist px-4 py-3">
            <p className="flex-1">
              Last time you scored <strong>{num(result.score)} out of {num(result.max)}</strong>. A new
              attempt replaces it.
            </p>
            <Link href={pathFor("solutions", testRef)} className="font-semibold underline underline-offset-4">Solutions</Link>
            <Link href={pathFor("analysis", testRef)} className="font-semibold underline underline-offset-4">Analysis</Link>
          </div>
        )
      }
    />
  );
}
