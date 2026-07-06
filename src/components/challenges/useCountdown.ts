"use client";

import { useEffect, useRef, useState } from "react";

/** A simple countdown timer. Returns remaining ms and a start timestamp ref. */
export function useCountdown(seconds: number | undefined, onExpire: () => void) {
  const [remainingMs, setRemainingMs] = useState((seconds ?? 0) * 1000);
  const startedAt = useRef(Date.now());
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!seconds) return;
    const totalMs = seconds * 1000;
    startedAt.current = Date.now();
    const id = window.setInterval(() => {
      const left = Math.max(0, totalMs - (Date.now() - startedAt.current));
      setRemainingMs(left);
      if (left <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        window.clearInterval(id);
        onExpireRef.current();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [seconds]);

  return { remainingMs, startedAt };
}
