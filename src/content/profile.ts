// Profile content extracted from the legacy portfolio (legacy/index.html) and
// lightly enriched for the game framing. Single source of truth for identity.

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  handle?: string;
  /** Whether the link was verified from the legacy site (vs. a placeholder). */
  verified: boolean;
}

export interface Stat {
  value: string;
  label: string;
}

export const profile = {
  name: "Usama Ishfaq",
  title: "Software Engineer & Mobile Developer",
  roles: [
    "Software Engineer & Mobile Developer",
    "Full-Stack Developer",
    "AI/ML Tools Specialist",
    "Flutter Expert",
    "Problem Solver",
  ],
  tagline:
    "Passionate Software Engineer with 4+ years of experience across full-stack web, mobile, and cloud — building scalable, user-centric applications that solve real problems.",
  bio: [
    "I am a passionate Software Engineer with 4+ years of experience in full-stack web and mobile development. I specialize in creating robust, scalable applications using modern technologies like Flutter, ReactJS, NodeJS, and cloud platforms.",
    "My journey spans from freelancing to working with innovative companies like Turing.com as an LLM Engineer, where I honed my skills in AI integration and cutting-edge development practices. I love solving complex problems and building applications that make a real impact.",
  ],
  location: "Lahore, Pakistan",
  education: "FAST NUCES Lahore",
  email: "usamasandhu1642@gmail.com",
  phone: "+92 308 6830973",
  resumeUrl:
    "https://drive.usercontent.google.com/u/0/uc?id=1iGFsyjUZfU-g0h_QlkvDFPyv8YrU55N0&export=download",
  calendlyUrl: "https://calendly.com/usamaishfaq",
  avatarUrl:
    "https://raw.githubusercontent.com/usamasindhu/assets/refs/heads/main/profile.jpg",
  stats: [
    { value: "25+", label: "Projects Completed" },
    { value: "4+", label: "Years Experience" },
    { value: "7+", label: "Years Coding" },
    { value: "10+", label: "Technologies" },
  ] satisfies Stat[],
  socials: [
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/usamasindhu",
      handle: "usamasindhu",
      verified: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      // Legacy site had a broken "#" href — update this when available.
      url: "https://www.linkedin.com/in/usamaishfaq",
      handle: "usamaishfaq",
      verified: false,
    },
    {
      id: "calendly",
      label: "Calendly",
      url: "https://calendly.com/usamaishfaq",
      verified: true,
    },
  ] satisfies SocialLink[],
} as const;

export type Profile = typeof profile;
