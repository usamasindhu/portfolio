import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FallbackShell } from "@/components/content/FallbackShell";
import { ProjectContent } from "@/components/content/PortfolioContent";
import { projects, getProject } from "@/content/projects";
import { accentCss } from "@/game/theme";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <FallbackShell title={project.title} subtitle={project.company} accent={accentCss(project.accent)}>
      <ProjectContent project={project} />
    </FallbackShell>
  );
}
