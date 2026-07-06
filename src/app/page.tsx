import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { ProjectCard } from "@/components/site/ProjectCard";
import {
  ExperienceContent,
  SkillsContent,
  ContactContent,
} from "@/components/content/PortfolioContent";
import { PortfolioJsonLd } from "@/components/system/PortfolioJsonLd";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-white/5 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.35em] text-neon-cyan">
            {eyebrow}
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteNav />

      <main id="content">
        {/* Hero */}
        <section
          id="top"
          className="relative flex min-h-[100dvh] items-center overflow-hidden pt-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,212,255,0.12),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(124,58,237,0.14),transparent_45%)]"
          />
          <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="font-mono text-xs uppercase tracking-[0.35em] text-neon-purple">
              {profile.roles.slice(0, 3).join("  ·  ")}
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-white neon-text sm:text-6xl">
              {profile.name}
            </h1>
            <p className="mt-3 font-mono text-base text-neon-cyan sm:text-lg">{profile.title}</p>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {profile.tagline}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#projects" className="btn btn-primary px-5 py-2.5">
                View My Work
              </a>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn px-5 py-2.5"
              >
                Download Résumé
              </a>
              <Link
                href="/play"
                className="btn px-5 py-2.5 border-neon-purple/60 text-white hover:border-neon-purple hover:shadow-neon-purple"
              >
                <span aria-hidden="true">▶</span> Play the Dungeon
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {profile.stats.map((s) => (
                <div key={s.label} className="panel px-4 py-5 text-center">
                  <div className="font-display text-3xl font-bold text-neon-cyan neon-text">
                    {s.value}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-ink-soft">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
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
        </section>

        {/* About */}
        <Section id="about" eyebrow="Who I am" title="About Me">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              {profile.bio.map((p, i) => (
                <p key={i} className="text-base leading-relaxed text-ink-soft">
                  {p}
                </p>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                {profile.roles.map((r) => (
                  <span key={r} className="tag border-neon-purple/40 text-ink">
                    {r}
                  </span>
                ))}
              </div>
            </div>
            <div className="panel h-fit space-y-3 p-5">
              <h3 className="font-mono text-xs uppercase tracking-widest text-neon-gold">
                Quick Facts
              </h3>
              <Fact label="Location" value={profile.location} />
              <Fact label="Education" value={profile.education} />
              <Fact label="Email" value={profile.email} href={`mailto:${profile.email}`} />
              <Fact
                label="Phone"
                value={profile.phone}
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
              />
            </div>
          </div>
        </Section>

        {/* Experience */}
        <Section id="experience" eyebrow="Where I've worked" title="Experience">
          <ExperienceContent />
        </Section>

        {/* Skills */}
        <Section id="skills" eyebrow="What I use" title="Skills & Tooling">
          <SkillsContent />
        </Section>

        {/* Projects */}
        <Section id="projects" eyebrow="Selected work" title="Projects">
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </Section>

        {/* Contact */}
        <Section id="contact" eyebrow="Say hello" title="Get In Touch">
          <ContactContent />
        </Section>
      </main>

      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 font-mono text-[11px] text-ink-muted sm:flex-row sm:px-6">
          <span>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </span>
          <span className="flex items-center gap-4">
            <Link href="/play" className="hover:text-neon-cyan">
              Play the Dungeon →
            </Link>
            <a
              href={profile.socials[0]?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neon-cyan"
            >
              GitHub
            </a>
          </span>
        </div>
      </footer>

      <PortfolioJsonLd />
    </>
  );
}

function Fact({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{label}</div>
      {href ? (
        <a href={href} className="break-words font-mono text-sm text-neon-cyan hover:underline">
          {value}
        </a>
      ) : (
        <div className="font-mono text-sm text-ink">{value}</div>
      )}
    </div>
  );
}
