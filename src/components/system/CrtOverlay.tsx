"use client";

import { useEffect } from "react";
import { useGameStore } from "@/state/gameStore";

/** Renders the scanline overlay and syncs the `crt` body class with settings. */
export function CrtOverlay() {
  const crt = useGameStore((s) => s.settings.crt);
  const reducedMotion = useGameStore((s) => s.settings.reducedMotion);

  useEffect(() => {
    const enabled = crt && !reducedMotion;
    document.body.classList.toggle("crt", enabled);
  }, [crt, reducedMotion]);

  return <div className="crt-overlay" aria-hidden="true" />;
}
