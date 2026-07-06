import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — Portfolio Dungeon`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background:
            "radial-gradient(circle at 20% 20%, rgba(0,212,255,0.25), transparent 45%), radial-gradient(circle at 85% 80%, rgba(124,58,237,0.3), transparent 45%), #0a0a0a",
          color: "#fff",
          fontFamily: "monospace",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 8, color: "#7c3aed" }}>
          A PLAYABLE PORTFOLIO
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, marginTop: 12, color: "#fff" }}>
          {profile.name}
        </div>
        <div style={{ fontSize: 40, marginTop: 8, color: "#00d4ff" }}>{profile.title}</div>
        <div style={{ fontSize: 28, marginTop: 40, color: "#a0a0a0" }}>
          Clear the trials · Unlock the case studies · Race the leaderboard
        </div>
      </div>
    ),
    { ...size },
  );
}
