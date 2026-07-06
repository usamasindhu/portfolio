import { profile } from "@/content/profile";
import { experience } from "@/content/experience";
import { skills, skillCategories, type SkillCategory } from "@/content/skills";
import { projects, type Project } from "@/content/projects";
import { accentCss } from "@/game/theme";

// Presentational, dependency-free content blocks shared by the in-game case
// study modal (client) and the accessible /fallback routes (server).

export function AboutContent() {
  return (
    <div className="space-y-5">
      {profile.bio.map((p, i) => (
        <p key={i} className="text-sm leading-relaxed text-ink-soft">
          {p}
        </p>
      ))}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {profile.stats.map((s) => (
          <div key={s.label} className="panel px-3 py-4 text-center">
            <div className="font-display text-2xl font-bold text-neon-cyan neon-text">
              {s.value}
            </div>
            <div className="mt-1 font-mono text-[11px] text-ink-soft">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExperienceContent() {
  return (
    <ol className="relative space-y-6 border-l border-white/10 pl-5">
      {experience.map((e) => (
        <li key={e.id} className="relative">
          <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-neon-gold bg-bg shadow-[0_0_10px_#ffd166]" />
          <h3 className="font-display text-base font-bold text-ink">{e.role}</h3>
          <div className="font-mono text-xs text-neon-gold">{e.company}</div>
          <div className="font-mono text-[11px] text-ink-muted">{e.period}</div>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-ink-soft">
            {e.highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function SkillsContent() {
  const categories = Object.keys(skillCategories) as SkillCategory[];
  return (
    <div className="space-y-5">
      {categories.map((cat) => {
        const items = skills.filter((s) => s.category === cat);
        if (items.length === 0) return null;
        return (
          <div key={cat}>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-neon-lime">
              {skillCategories[cat]}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {items.map((s) => (
                <div key={s.id} className="panel flex items-center gap-3 px-3 py-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-neon-lime/40 font-mono text-neon-lime">
                    {s.glyph}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-sm text-ink">{s.name}</span>
                      <span className="font-mono text-[10px] text-ink-muted">
                        {s.level}/5
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/50">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-neon-lime to-neon-cyan"
                        style={{ width: `${(s.level / 5) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1 truncate font-mono text-[10px] text-ink-muted">
                      {s.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ContactContent() {
  const rows = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { label: "Location", value: profile.location },
    { label: "Education", value: profile.education },
  ];
  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="panel px-3 py-2.5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              {r.label}
            </div>
            {r.href ? (
              <a href={r.href} className="font-mono text-sm text-neon-cyan hover:underline">
                {r.value}
              </a>
            ) : (
              <div className="font-mono text-sm text-ink">{r.value}</div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={`mailto:${profile.email}`} className="btn btn-primary">
          Send a Message
        </a>
        <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn">
          Download Resume
        </a>
        <a href={profile.calendlyUrl} target="_blank" rel="noopener noreferrer" className="btn">
          Schedule a Call
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        {profile.socials.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="tag hover:border-neon-cyan/60 hover:text-ink"
          >
            {s.label}
            {s.handle ? ` · ${s.handle}` : ""}
          </a>
        ))}
      </div>
    </div>
  );
}

export function ProjectContent({ project }: { project: Project }) {
  const accent = accentCss(project.accent);
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-ink-soft">{project.summary}</p>

      <div className="flex flex-wrap gap-1.5">
        {project.tags.map((t) => (
          <span key={t} className="tag" style={{ borderColor: `${accent}55`, color: accent }}>
            {t}
          </span>
        ))}
      </div>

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
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn">
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function CaseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-1.5 font-mono text-xs uppercase tracking-widest text-ink-muted">
        {title}
      </h3>
      {children}
    </div>
  );
}

export { projects };
