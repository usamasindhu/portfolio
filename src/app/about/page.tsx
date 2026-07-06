import type { Metadata } from "next";
import { FallbackShell } from "@/components/content/FallbackShell";
import { AboutContent } from "@/components/content/PortfolioContent";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "About",
  description: profile.tagline,
};

export default function AboutPage() {
  return (
    <FallbackShell title="About" subtitle="The Origin" accent="#00d4ff">
      <AboutContent />
    </FallbackShell>
  );
}
