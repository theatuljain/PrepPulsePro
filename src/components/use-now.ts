"use client";

import { useEffect, useState } from "react";

/** Ticks every second, using the server's clock so a wrong device clock is harmless. */
export function useNow(serverNow: number) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const opened = performance.now();
    const timer = setInterval(
      () => setNow(serverNow + performance.now() - opened),
      1000,
    );
    return () => clearInterval(timer);
  }, [serverNow]);
  return now;
}
