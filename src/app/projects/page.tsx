import type { Metadata } from "next";
import Link from "next/link";
import { FallbackShell } from "@/components/content/FallbackShell";
import { projects } from "@/content/projects";
import { accentCss } from "@/game/theme";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected projects by Usama Ishfaq across mobile, web, AI, and cloud.",
};

export default function ProjectsPage() {
  return (
    <FallbackShell title="Projects" subtitle="The Vaults" accent="#ff6b6b">
      <div className="grid gap-3 sm:grid-cols-2">
        {projects.map((p) => {
          const accent = accentCss(p.accent);
          return (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="panel block p-4 transition hover:-translate-y-0.5 hover:shadow-neon"
              style={{ borderColor: `${accent}44` }}
            >
              <h2 className="font-display text-base font-bold" style={{ color: accent }}>
                {p.title}
              </h2>
              {p.company && (
                <div className="font-mono text-[11px] text-ink-muted">{p.company}</div>
              )}
              <p className="mt-2 text-sm text-ink-soft">{p.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </FallbackShell>
  );
}
