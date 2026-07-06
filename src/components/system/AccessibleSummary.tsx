import Link from "next/link";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { experience } from "@/content/experience";
import { skills } from "@/content/skills";

// Server-rendered, screen-reader-friendly text alternative to the canvas game.
// Present in the initial HTML so crawlers and assistive tech get the full
// portfolio even though the primary experience is an interactive game.
export function AccessibleSummary() {
  return (
    <section id="content" aria-label={`${profile.name} portfolio, text version`} className="sr-only">
      <h1>
        {profile.name} — {profile.title}
      </h1>
      <p>{profile.tagline}</p>
      {profile.bio.map((p, i) => (
        <p key={i}>{p}</p>
      ))}

      <h2>Experience</h2>
      <ul>
        {experience.map((e) => (
          <li key={e.id}>
            {e.role} — {e.company} ({e.period})
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <ul>
        {skills.map((s) => (
          <li key={s.id}>
            {s.name}: {s.description}
          </li>
        ))}
      </ul>

      <h2>Projects</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`}>{p.title}</Link> — {p.summary}
          </li>
        ))}
      </ul>

      <h2>Contact</h2>
      <ul>
        <li>
          Email: <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </li>
        <li>Location: {profile.location}</li>
        <li>Education: {profile.education}</li>
        {profile.socials.map((s) => (
          <li key={s.id}>
            <a href={s.url}>{s.label}</a>
          </li>
        ))}
      </ul>

      <nav aria-label="Text version navigation">
        <Link href="/about">About</Link> · <Link href="/skills">Skills</Link> ·{" "}
        <Link href="/projects">Projects</Link> · <Link href="/contact">Contact</Link>
      </nav>
    </section>
  );
}
