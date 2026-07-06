"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Optional browser client for direct public reads (uses the anon key + RLS).
// The app reads the leaderboard through the API route by default; this is here
// for consumers that prefer realtime subscriptions.

let cached: SupabaseClient | null | undefined;

export function getBrowserSupabase(): SupabaseClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    cached = null;
    return cached;
  }
  cached = createClient(url, anon, { auth: { persistSession: false } });
  return cached;
}
