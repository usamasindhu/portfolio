// Skills extracted from legacy/index.html (#skills), organized into categories
// so the Skills room can render them as an inventory / skill tree.

export type SkillCategory = "mobile" | "frontend" | "backend" | "cloud" | "ai" | "tooling";

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  /** 1–5 proficiency used for the in-game "equipment" bars. */
  level: 1 | 2 | 3 | 4 | 5;
  /** Single-glyph fallback shown in the canvas / mono UI. */
  glyph: string;
}

export const skillCategories: Record<SkillCategory, string> = {
  mobile: "Mobile",
  frontend: "Frontend",
  backend: "Backend",
  cloud: "Cloud & Infra",
  ai: "AI / ML",
  tooling: "Tooling",
};

export const skills: Skill[] = [
  { id: "flutter", name: "Flutter", category: "mobile", level: 5, glyph: "F", description: "Cross-platform mobile development." },
  { id: "react", name: "ReactJS", category: "frontend", level: 5, glyph: "R", description: "Modern web development." },
  { id: "node", name: "NodeJS", category: "backend", level: 4, glyph: "N", description: "Backend development." },
  { id: "firebase", name: "Firebase", category: "cloud", level: 4, glyph: "*", description: "Cloud platform & database." },
  { id: "aws", name: "AWS", category: "cloud", level: 3, glyph: "A", description: "Cloud infrastructure." },
  { id: "python", name: "Python", category: "backend", level: 4, glyph: "P", description: "AI/ML & backend development." },
  { id: "aiml", name: "AI/ML", category: "ai", level: 4, glyph: "^", description: "Machine learning integration." },
  { id: "docker", name: "Docker", category: "tooling", level: 3, glyph: "D", description: "Containerization." },
  { id: "javascript", name: "JavaScript", category: "frontend", level: 5, glyph: "J", description: "Full-stack development." },
  { id: "mongodb", name: "MongoDB", category: "backend", level: 4, glyph: "M", description: "NoSQL database." },
  { id: "git", name: "Git", category: "tooling", level: 5, glyph: "G", description: "Version control." },
  { id: "elasticsearch", name: "ElasticSearch", category: "backend", level: 3, glyph: "E", description: "Search & analytics." },
];
