"use client";

import { useEffect, useRef } from "react";
import { gameBus, type SfxName } from "@/game/bus";
import { useGameStore } from "@/state/gameStore";

// WebAudio SFX synthesizer — no audio files needed. Short synthesized blips are
// generated per cue and respect the mute setting. The AudioContext is created
// lazily and resumed on the first user gesture (autoplay policy compliant).

interface Voice {
  freq: number;
  type: OscillatorType;
  dur: number;
  slideTo?: number;
  gain?: number;
}

const VOICES: Record<SfxName, Voice> = {
  step: { freq: 180, type: "square", dur: 0.04, gain: 0.05 },
  interact: { freq: 520, type: "triangle", dur: 0.08 },
  select: { freq: 660, type: "triangle", dur: 0.07 },
  door: { freq: 300, type: "sawtooth", dur: 0.22, slideTo: 520 },
  unlock: { freq: 440, type: "triangle", dur: 0.28, slideTo: 880 },
  win: { freq: 523, type: "triangle", dur: 0.4, slideTo: 1046 },
  lose: { freq: 400, type: "sawtooth", dur: 0.35, slideTo: 120 },
  hurt: { freq: 160, type: "square", dur: 0.2, slideTo: 90 },
  finish: { freq: 392, type: "triangle", dur: 0.6, slideTo: 1568 },
};

export function AudioController() {
  const muted = useGameStore((s) => s.settings.muted);
  const mutedRef = useRef(muted);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    const AudioCtx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ensure = () => {
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    };
    window.addEventListener("pointerdown", ensure);
    window.addEventListener("keydown", ensure);

    const play = ({ name }: { name: SfxName }) => {
      if (mutedRef.current) return;
      const ctx = ctxRef.current;
      if (!ctx) return;
      const v = VOICES[name];
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      if (v.slideTo) osc.frequency.exponentialRampToValueAtTime(v.slideTo, now + v.dur);
      const peak = v.gain ?? 0.12;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + v.dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + v.dur + 0.02);
    };

    const off = gameBus.on("sfx", play);
    return () => {
      off();
      window.removeEventListener("pointerdown", ensure);
      window.removeEventListener("keydown", ensure);
    };
  }, []);

  return null;
}
