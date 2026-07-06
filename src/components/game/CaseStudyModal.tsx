"use client";

import { useGameStore } from "@/state/gameStore";
import { getProject } from "@/content/projects";
import { accentCss } from "@/game/theme";
import { ModalShell } from "./ModalShell";
import {
  AboutContent,
  ExperienceContent,
  SkillsContent,
  ContactContent,
  ProjectContent,
} from "@/components/content/PortfolioContent";

const SECTION_META: Record<
  string,
  { title: string; accent: string; render: () => React.ReactNode }
> = {
  about: { title: "The Origin · About", accent: "#00d4ff", render: () => <AboutContent /> },
  experience: {
    title: "The Timeline · Experience",
    accent: "#ffd166",
    render: () => <ExperienceContent />,
  },
  skills: { title: "The Arsenal · Skills", accent: "#7cfc00", render: () => <SkillsContent /> },
  contact: {
    title: "The Gate Out · Contact",
    accent: "#7c3aed",
    render: () => <ContactContent />,
  },
};

export function CaseStudyModal() {
  const ref = useGameStore((s) => s.activeCaseStudy);
  const close = useGameStore((s) => s.closeCaseStudy);

  if (!ref) return null;

  if (ref.type === "project") {
    const project = getProject(ref.id);
    if (!project) return null;
    return (
      <ModalShell
        title={`Vault Cracked · ${project.title}`}
        accent={accentCss(project.accent)}
        size="lg"
        onClose={close}
      >
        <ProjectContent project={project} />
      </ModalShell>
    );
  }

  const meta = SECTION_META[ref.id];
  if (!meta) return null;
  return (
    <ModalShell title={meta.title} accent={meta.accent} size="lg" onClose={close}>
      {meta.render()}
    </ModalShell>
  );
}
