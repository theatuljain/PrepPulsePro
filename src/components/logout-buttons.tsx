"use client";

import { useState } from "react";
import { logoutStudent } from "@/app/student-actions";
import { syncAccount } from "./account";
import { clearBrowser } from "./stored";
import { readRunning } from "./use-running";

export function LogoutButtons() {
  const [message, setMessage] = useState("");

  async function logout(everywhere: boolean) {
    const running = readRunning().length;
    if (running && !confirm(`You have ${running === 1 ? "a test" : `${running} tests`} that you did not submit. Logging out removes the answers of ${running === 1 ? "that test" : "those tests"}. Log out?`)) return;
    setMessage("Logging out…");
    try {
      // The last changes go to the account first.
      await syncAccount();
      await logoutStudent(everywhere);
      clearBrowser();
      // A full page load, so nothing of this student stays in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch {
      setMessage("You are still logged in. Check your internet connection and try again.");
    }
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button className="btn btn-primary" onClick={() => void logout(false)}>Log out</button>
        <button className="btn btn-plain" onClick={() => void logout(true)}>Log out on all devices</button>
      </div>
      <p role="status" className="mt-3">{message}</p>
    </>
  );
}
