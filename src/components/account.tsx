"use client";

import { useEffect, useSyncExternalStore } from "react";
import { loginOpen } from "@/lib/site";
import type { Account, Change } from "@/types";
import { loadSession } from "./exam/session";
import { CHANGED, clearBrowser, dropPending, OWNER, pendingChanges, queueEverything, showLists } from "./stored";

const REV = "ppp:rev";
const nobody: Account = { student: null };

let account: Account | undefined = loginOpen ? undefined : nobody;
const listeners = new Set<() => void>();

function publish(next: Account) {
  account = next;
  listeners.forEach((l) => l());
}

/** The student who is logged in on this browser. undefined while the server is asked. */
export const useAccount = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => account,
    () => (loginOpen ? undefined : nobody),
  );

async function ask(rev: string | null): Promise<Account> {
  const res = await fetch(`/account/me?rev=${rev ?? ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`The account could not be read: ${res.status}`);
  return res.json();
}

/** The answers are needed to mark the test again. They are in this browser for the newest attempt of each test. */
function withAnswers(change: Change): Change {
  if (change.list !== "history" || change.record.test.kind !== "practice") return change;
  const { record } = change;
  const session = loadSession(record.test);
  const same = session?.result && (session.run ? session.run === record.id : session.result.score === record.score);
  return same ? { ...change, answers: session.answers } : change;
}

/** Sends the changes that are waiting. Returns true when the account now has something this browser may not. */
async function send(student: string) {
  let news = false;
  for (let batch = pendingChanges().slice(0, 25); batch.length; batch = pendingChanges().slice(0, 25)) {
    const res = await fetch("/account/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student, changes: batch.map(withAnswers) }),
    });
    if (!res.ok) throw new Error(`The changes could not be saved: ${res.status}`);
    const { rev } = (await res.json()) as { rev: number };
    dropPending(batch.length);
    // Another device changed something when the number jumps. A finished test is marked by the server.
    if (rev === Number(localStorage.getItem(REV) ?? NaN) + 1 && batch.every((c) => c.list !== "history")) localStorage.setItem(REV, String(rev));
    else news = true;
  }
  return news;
}

async function work() {
  let next = await ask(localStorage.getItem(REV));
  if (next.student) {
    const { id } = next.student;
    const owner = localStorage.getItem(OWNER);
    if (owner !== id) {
      // Lists of another student are never mixed in. Tests taken before the first login are.
      if (owner) clearBrowser();
      else queueEverything();
      localStorage.setItem(OWNER, id);
      localStorage.removeItem(REV);
    }
    if ((await send(id)) || owner !== id) next = await ask(localStorage.getItem(REV));
    if (next.student?.id === id && next.lists && pendingChanges().length === 0) {
      showLists(next.lists);
      localStorage.setItem(REV, String(next.rev));
    }
  }
  publish({ student: next.student, guestTest: next.guestTest });
}

/** Brings this browser and the account to the same state. Two tabs never do it at the same time. */
export async function syncAccount() {
  if (!loginOpen) return;
  try {
    await (navigator.locks ? navigator.locks.request("ppp-account", work) : work());
  } catch (error) {
    // Without internet the lists stay in this browser, and the next try sends them.
    console.warn(error);
    if (!account) publish(nobody);
  }
}

/** Keeps the account up to date. It is once in the layout of the whole website. */
export function AccountSync() {
  useEffect(() => {
    // The admin panel has a login of its own.
    if (!loginOpen || window.location.pathname.startsWith("/admin")) return;
    let timer = 0;
    const later = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => void syncAccount(), 400);
    };
    void syncAccount();
    window.addEventListener(CHANGED, later);
    window.addEventListener("online", later);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(CHANGED, later);
      window.removeEventListener("online", later);
    };
  }, []);
  return null;
}
