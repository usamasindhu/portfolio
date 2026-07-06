import { accentCss } from "@/game/theme";
import type { Project } from "@/content/projects";

export function ProjectCard({ project }: { project: Project }) {
  const accent = accentCss(project.accent);
  return (
    <article className="panel flex flex-col gap-4 p-5 transition hover:border-white/20">
      <div className="flex items-start gap-3">
        <span
          className="mt-1 h-3 w-3 shrink-0 rounded-full"
          style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-ink">{project.title}</h3>
          {project.company && (
            <div className="font-mono text-[11px] uppercase tracking-widest" style={{ color: accent }}>
              {project.company}
            </div>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-ink-soft">{project.summary}</p>

      <div className="flex flex-wrap gap-1.5">
        {project.tags.map((t) => (
          <span key={t} className="tag" style={{ borderColor: `${accent}55`, color: accent }}>
            {t}
          </span>
        ))}
      </div>

      <details className="group mt-auto">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-mono text-xs text-ink-muted transition hover:text-ink [&::-webkit-details-marker]:hidden">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className="transition-transform group-open:rotate-90"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          View case study
        </summary>

        <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
          <CaseSection title="The Problem">
            <p className="text-sm leading-relaxed text-ink-soft">{project.caseStudy.problem}</p>
          </CaseSection>
          <CaseSection title="My Role">
            <p className="text-sm leading-relaxed text-ink-soft">{project.caseStudy.role}</p>
          </CaseSection>
          <CaseSection title="Approach">
            <ul className="list-disc space-y-1 pl-4 text-sm text-ink-soft">
              {project.caseStudy.approach.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </CaseSection>
          <CaseSection title="Outcome">
            <p className="text-sm leading-relaxed text-ink-soft">{project.caseStudy.outcome}</p>
          </CaseSection>

          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {project.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn text-xs">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </details>
    </article>
  );
}

function CaseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-1.5 font-mono text-[11px] uppercase tracking-widest text-ink-muted">{title}</h4>
      {children}
    </div>
  );
}
