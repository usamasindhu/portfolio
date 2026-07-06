import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="font-display text-6xl font-black text-neon-coral neon-text">404</div>
      <p className="font-mono text-sm text-ink-soft">
        This chamber doesn&apos;t exist in the dungeon.
      </p>
      <Link href="/" className="btn btn-primary">
        Return to the Nexus
      </Link>
    </div>
  );
}
