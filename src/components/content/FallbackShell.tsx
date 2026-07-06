import Link from "next/link";
import { profile } from "@/content/profile";

const NAV = [
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
  { href: "/play", label: "Play" },
];

export function FallbackShell({
  title,
  subtitle,
  accent = "#00d4ff",
  children,
}: {
  title: string;
  subtitle?: string;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto min-h-[100dvh] max-w-3xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="font-display text-sm font-bold text-ink hover:text-neon-cyan">
          {profile.name}
          <span className="ml-2 font-mono text-[11px] font-normal text-ink-muted">
            ← back to portfolio
          </span>
        </Link>
        <nav aria-label="Sections" className="flex flex-wrap gap-3 font-mono text-xs">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-ink-soft hover:text-neon-cyan">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <main id="content">
        <h1 className="font-display text-2xl font-extrabold neon-text" style={{ color: accent }}>
          {title}
        </h1>
        {subtitle && <p className="mt-1 font-mono text-sm text-ink-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </main>

      <footer className="mt-12 border-t border-white/10 pt-4 font-mono text-[11px] text-ink-muted">
        © {new Date().getFullYear()} {profile.name}. Built as a playable portfolio.
      </footer>
    </div>
  );
}
