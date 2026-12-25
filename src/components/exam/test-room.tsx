"use client";

import { useState, useSyncExternalStore } from "react";
import { startTest } from "@/app/actions";
import type { PaperMeta, TestRef } from "@/types";
import { Instructions, type Schedule } from "./instructions";
import { ResultView } from "./result-view";
import { Runner } from "./runner";
import { loadSession, saveSession, type Session } from "./session";

type Props = { testRef: TestRef; meta: PaperMeta; schedule?: Schedule };

const never = () => () => {};

export function TestRoom(props: Props) {
  // Saved progress lives in the browser, so wait for it before drawing the room.
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  return inBrowser ? <Room {...props} /> : <p className="p-8 text-lg">Opening the test…</p>;
}

function Room({ testRef, meta, schedule }: Props) {
  const [session, setSession] = useState<Session | null>(() => loadSession(testRef));

  const update = (next: Session | null) => {
    saveSession(testRef, next);
    setSession(next);
  };

  async function begin(name: string) {
    const res = await startTest(testRef, name);
    if (!res.ok) return res.error;
    const first = res.paper.paper[0].questions[0].id;
    update({
      name,
      attemptId: res.attemptId,
      paper: res.paper,
      deadline: Date.now() + res.remaining,
      current: 0,
      answers: {},
      marked: {},
      visited: { [first]: true },
    });
    return null;
  }

  if (!session) return <Instructions meta={meta} schedule={schedule} onBegin={begin} />;
  if (session.result) {
    return <ResultView testRef={testRef} session={session} onChange={update} />;
  }
  return <Runner testRef={testRef} session={session} onChange={update} />;
}
