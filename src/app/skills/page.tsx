import type { Metadata } from "next";
import { FallbackShell } from "@/components/content/FallbackShell";
import { SkillsContent } from "@/components/content/PortfolioContent";

export const metadata: Metadata = {
  title: "Skills",
  description: "The technologies and tools Usama Ishfaq works with across mobile, web, cloud, and AI.",
};

export default function SkillsPage() {
  return (
    <FallbackShell title="Skills" subtitle="The Arsenal" accent="#7cfc00">
      <SkillsContent />
    </FallbackShell>
  );
}
