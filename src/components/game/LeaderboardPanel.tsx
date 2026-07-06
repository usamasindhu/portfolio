"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/state/gameStore";
import { fetchLeaderboard, fetchGhost } from "@/lib/leaderboard/client";
import type { GhostCheckpoint, LeaderboardEntry, PersistenceSource } from "@/lib/leaderboard/types";
import { getClientId } from "@/lib/clientId";
import { getProject } from "@/content/projects";
import { formatTime } from "@/game/scoring";
import { ModalShell } from "./ModalShell";

const SECTION_NAMES: Record<string, string> = {
  about: "About",
  experience: "Experience",
  skills: "Skills",
  contact: "Contact",
};

function prettyLabel(label: string): string {
  const [type, id] = label.split(":");
  if (type === "project") return getProject(id)?.title ?? id;
  return SECTION_NAMES[id] ?? id;
}

export function LeaderboardPanel() {
  const open = useGameStore((s) => s.leaderboardOpen);
  const close = useGameStore((s) => s.closeLeaderboard);
  const myCheckpoints = useGameStore((s) => s.checkpoints);

  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [source, setSource] = useState<PersistenceSource>("memory");
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [ghost, setGhost] = useState<GhostCheckpoint[] | null>(null);
  const clientId = typeof window !== "undefined" ? getClientId() : "";

  useEffect(() => {
    if (!open) return;
    setEntries(null);
    setError(false);
    setSelected(null);
    setGhost(null);
    fetchLeaderboard(50)
      .then((r) => {
        setEntries(r.entries);
        setSource(r.source);
      })
      .catch(() => setError(true));
  }, [open]);

  if (!open) return null;

  const selectEntry = async (id: string) => {
    setSelected(id);
    setGhost(null);
    const g = await fetchGhost(id);
    setGhost(g);
  };

  return (
    <ModalShell title="Hall of Records" accent="#ffd166" size="lg" onClose={close}>
      <p className="mb-3 font-mono text-xs text-ink-muted">
        Fastest, highest-scoring runs through the dungeon. Pick a runner to race their ghost pace.
        {source === "memory" && (
          <span className="ml-1 text-neon-coral">
            (local demo store — set Supabase env vars for a shared, durable board)
          </span>
        )}
      </p>

      {error && <div className="font-mono text-sm text-neon-coral">Could not load the board.</div>}
      {!entries && !error && (
        <div className="py-8 text-center font-mono text-sm text-ink-muted">Loading…</div>
      )}

      {entries && entries.length === 0 && (
        <div className="py-8 text-center font-mono text-sm text-ink-muted">
          No runs recorded yet. Be the first to reach the Gate.
        </div>
      )}

      {entries && entries.length > 0 && (
        <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="scroll-slim max-h-[52vh] overflow-y-auto pr-1">
            <table className="w-full border-collapse text-left font-mono text-sm">
              <thead className="sticky top-0 bg-bg-panel/95 text-[10px] uppercase tracking-widest text-ink-muted">
                <tr>
                  <th className="px-2 py-2">#</th>
                  <th className="px-2 py-2">Runner</th>
                  <th className="px-2 py-2 text-right">Score</th>
                  <th className="px-2 py-2 text-right">Time</th>
                  <th className="px-2 py-2 text-right">%</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => {
                  const isMe = e.id === clientId;
                  const isSel = e.id === selected;
                  return (
                    <tr
                      key={e.id}
                      onClick={() => selectEntry(e.id)}
                      className={[
                        "cursor-pointer border-t border-white/5 transition",
                        isSel ? "bg-neon-gold/10" : "hover:bg-white/5",
                      ].join(" ")}
                    >
                      <td className="px-2 py-2 text-ink-muted">{i + 1}</td>
                      <td className="px-2 py-2">
                        <span className={isMe ? "text-neon-cyan" : "text-ink"}>{e.name}</span>
                        {isMe && <span className="ml-1 text-[10px] text-neon-cyan">(you)</span>}
                        <span
                          className="ml-2 rounded px-1 text-[10px]"
                          style={{ color: "#ffd166", border: "1px solid #ffd16655" }}
                        >
                          {e.rank}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right font-bold text-neon-gold">{e.score}</td>
                      <td className="px-2 py-2 text-right text-ink-soft">{formatTime(e.timeMs)}</td>
                      <td className="px-2 py-2 text-right text-ink-soft">
                        {Math.round(e.completion * 100)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <GhostRace
            selected={selected ? entries.find((e) => e.id === selected) ?? null : null}
            ghost={ghost}
            mine={myCheckpoints}
          />
        </div>
      )}
    </ModalShell>
  );
}

function GhostRace({
  selected,
  ghost,
  mine,
}: {
  selected: LeaderboardEntry | null;
  ghost: GhostCheckpoint[] | null;
  mine: GhostCheckpoint[];
}) {
  if (!selected) {
    return (
      <div className="panel flex items-center justify-center p-4 text-center font-mono text-xs text-ink-muted">
        Select a runner to see their pace.
      </div>
    );
  }

  const myMap = new Map(mine.map((c) => [c.label, c.atMs]));

  return (
    <div className="panel p-4">
      <div className="mb-2 font-mono text-xs uppercase tracking-widest text-neon-gold">
        Ghost · {selected.name}
      </div>
      {!ghost && <div className="font-mono text-xs text-ink-muted">Loading pace…</div>}
      {ghost && ghost.length === 0 && (
        <div className="font-mono text-xs text-ink-muted">No pace data for this run.</div>
      )}
      {ghost && ghost.length > 0 && (
        <ul className="space-y-1.5 font-mono text-xs">
          {ghost.map((c) => {
            const mineAt = myMap.get(c.label);
            const delta = mineAt != null ? mineAt - c.atMs : null;
            return (
              <li key={c.label} className="flex items-center justify-between gap-2">
                <span className="truncate text-ink-soft">{prettyLabel(c.label)}</span>
                <span className="flex items-center gap-2">
                  <span className="text-neon-gold">{formatTime(c.atMs)}</span>
                  {delta != null && (
                    <span className={delta <= 0 ? "text-neon-lime" : "text-neon-coral"}>
                      {delta <= 0 ? "▲" : "▼"}
                      {formatTime(Math.abs(delta))}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {mine.length > 0 && (
        <div className="mt-3 border-t border-white/10 pt-2 font-mono text-[10px] text-ink-muted">
          ▲ = you were faster · ▼ = they were faster (vs your last run)
        </div>
      )}
    </div>
  );
}
