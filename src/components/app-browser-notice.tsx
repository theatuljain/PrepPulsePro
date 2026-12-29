"use client";

import { useState, useSyncExternalStore } from "react";

const never = () => () => {};
/** Google refuses a login in the small browsers inside other apps. */
const insideApp = () => /FBAN|FBAV|Instagram|Line\/|Telegram|; wv\)/i.test(navigator.userAgent);

export function AppBrowserNotice() {
  const shown = useSyncExternalStore(never, insideApp, () => false);
  const [copied, setCopied] = useState("");
  if (!shown) return null;
  return (
    <div role="note" className="mt-5 rounded-lg bg-[#fff3e6] px-4 py-3">
      <p>You opened this page inside another app, and Google does not allow a login there. Open the page in Chrome or Safari.</p>
      <button
        className="min-h-11 font-semibold underline underline-offset-4"
        onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopied("Link copied."), () => setCopied("Copy the address from the top of the screen."))}
      >
        Copy link
      </button>
      <span role="status" className="ml-3">{copied}</span>
    </div>
  );
}
