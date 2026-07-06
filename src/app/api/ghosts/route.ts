import { NextResponse } from "next/server";
import { getGhost } from "@/lib/leaderboard/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Ghost replay checkpoints for a single leaderboard entry, fetched on demand so
// the leaderboard list payload stays small. Ghosts are recorded as sparse
// per-trial timestamps (not raw movement), keeping storage cheap.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "missing_id" }, { status: 400 });
  }
  const checkpoints = await getGhost(id.slice(0, 64));
  if (!checkpoints) {
    return NextResponse.json({ checkpoints: [] });
  }
  return NextResponse.json({ checkpoints });
}
