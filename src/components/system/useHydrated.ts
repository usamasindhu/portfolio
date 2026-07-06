"use client";

import { useEffect, useState } from "react";

/** Returns true only after the first client render, to avoid hydration flashes. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
