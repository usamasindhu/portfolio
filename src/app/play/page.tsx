import type { Metadata } from "next";
import { GameShell } from "@/components/game/GameShell";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Play the Dungeon",
  description:
    "The interactive roguelike version of the portfolio. Clear trials to unlock real case studies, dodge the AI ARCHITECT, and race the leaderboard.",
  alternates: { canonical: "/play" },
  openGraph: {
    title: `${profile.name} — Portfolio Dungeon`,
    description:
      "An interactive roguelike portfolio. Clear the trials, unlock the case studies, race the leaderboard.",
    url: "/play",
    type: "website",
  },
};

export default function PlayPage() {
  return <GameShell />;
}
