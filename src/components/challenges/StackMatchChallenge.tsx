"use client";

import { useEffect, useRef, useState } from "react";
import type { StackMatchChallenge as TChallenge } from "@/game/types";
import type { ChallengeComponentProps } from "./types";
import { scoreFrom } from "./score";
import { useCountdown } from "./useCountdown";
import { ChallengeResultView } from "./ChallengeResultView";

interface Card {
  key: number;
  token: string;
  matched: boolean;
  flipped: boolean;
}

function buildDeck(tokens: string[]): Card[] {
  const deck: Card[] = [];
  tokens.forEach((t) => {
    deck.push({ key: deck.length, token: t, matched: false, flipped: false });
    deck.push({ key: deck.length, token: t, matched: false, flipped: false });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function StackMatchChallenge({ challenge, onResult }: ChallengeComponentProps<TChallenge>) {
  const pairs = challenge.tokens.length;
  const [deck, setDeck] = useState<Card[]>(() => buildDeck(challenge.tokens));
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const [done, setDone] = useState<null | { success: boolean; score: number }>(null);
  const startRef = useRef(Date.now());

  const finish = (success: boolean, moveCount: number) => {
    if (done) return;
    let score = 0;
    if (success) {
      const base = scoreFrom({
        timeMs: Date.now() - startRef.current,
        timeLimitMs: challenge.timeLimitSec ? challenge.timeLimitSec * 1000 : undefined,
        attempts: 1,
        hintsUsed: 0,
      });
      const extraMoves = Math.max(0, moveCount - pairs);
      score = Math.max(15, base - extraMoves * 3);
    }
    setDone({ success, score });
  };

  useCountdown(challenge.timeLimitSec, () => finish(false, moves));

  const flip = (key: number) => {
    if (lock || done) return;
    const card = deck.find((c) => c.key === key);
    if (!card || card.matched || card.flipped) return;

    const nextDeck = deck.map((c) => (c.key === key ? { ...c, flipped: true } : c));
    const nextSelected = [...selected, key];
    setDeck(nextDeck);
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      const moveCount = moves + 1;
      setMoves(moveCount);
      const [aKey, bKey] = nextSelected;
      const a = nextDeck.find((c) => c.key === aKey)!;
      const b = nextDeck.find((c) => c.key === bKey)!;
      if (a.token === b.token) {
        const matchedDeck = nextDeck.map((c) =>
          c.key === aKey || c.key === bKey ? { ...c, matched: true } : c,
        );
        setDeck(matchedDeck);
        setSelected([]);
        if (matchedDeck.every((c) => c.matched)) finish(true, moveCount);
      } else {
        setLock(true);
        window.setTimeout(() => {
          setDeck((d) =>
            d.map((c) => (c.key === aKey || c.key === bKey ? { ...c, flipped: false } : c)),
          );
          setSelected([]);
          setLock(false);
        }, 720);
      }
    }
  };

  // Guard: if timer already expired but component still mounted, avoid stuck state.
  useEffect(() => {
    if (done) setLock(true);
  }, [done]);

  if (done) {
    return (
      <ChallengeResultView
        success={done.success}
        score={done.score}
        note={
          done.success
            ? "The arsenal is memorized. It answers to you now."
            : "The vault reshuffles. The tools stay hidden."
        }
        onContinue={() =>
          onResult({
            success: done.success,
            score: done.score,
            timeMs: Date.now() - startRef.current,
            attempts: 1,
            hintsUsed: 0,
          })
        }
      />
    );
  }

  const cols = pairs >= 6 ? 4 : 3;

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-ink-soft">{challenge.prompt}</p>

      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {deck.map((card) => {
          const revealed = card.flipped || card.matched;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(card.key)}
              aria-label={revealed ? card.token : "Hidden card"}
              className={[
                "flex aspect-[4/3] items-center justify-center rounded-lg border font-mono text-sm transition",
                card.matched
                  ? "border-neon-lime/60 bg-neon-lime/10 text-neon-lime"
                  : revealed
                    ? "border-neon-cyan/60 bg-neon-cyan/10 text-neon-cyan"
                    : "border-white/10 bg-black/50 text-transparent hover:border-white/30",
              ].join(" ")}
            >
              {revealed ? card.token : "?"}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between font-mono text-xs text-ink-muted">
        <span>moves {moves}</span>
        <span>
          pairs {deck.filter((c) => c.matched).length / 2}/{pairs}
        </span>
      </div>
    </div>
  );
}
