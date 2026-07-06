// Projects extracted from legacy/index.html (#portfolio) and expanded into
// case studies. Copy is intentionally qualitative and easy to edit; add real
// links + screenshots under public/assets/projects/ as they become available.

import type { AccentColor } from "@/game/types";

export interface ProjectLink {
  label: string;
  url: string;
}

export interface CaseStudy {
  problem: string;
  role: string;
  approach: string[];
  outcome: string;
}

export interface Project {
  slug: string;
  title: string;
  company?: string;
  /** One-line summary shown on the project portal + case-study header. */
  summary: string;
  tags: string[];
  accent: AccentColor;
  /** The challenge that guards this project's case study. */
  challengeId: string;
  /** Optional screenshot path under /public. Falls back to a generated tile. */
  image?: string;
  caseStudy: CaseStudy;
  links: ProjectLink[];
}

export const projects: Project[] = [
  {
    slug: "ai-health-diagnostics",
    title: "AI Health Diagnostics App",
    company: "Tib.Al",
    summary:
      "Medical technology app with DICOM image processing and AI-powered treatment suggestions.",
    tags: ["Flutter", "AI/ML", "DICOM", "Python"],
    accent: "coral",
    challengeId: "ch-dicom-sequence",
    caseStudy: {
      problem:
        "Clinicians needed a mobile-friendly way to review medical imaging and receive AI-assisted treatment suggestions without wrestling with heavyweight desktop tooling.",
      role: "Software Engineer building the mobile client and parts of the imaging/AI backend.",
      approach: [
        "Built a Flutter client capable of loading and viewing DICOM medical images.",
        "Engineered backend services for DICOM processing and treatment-suggestion algorithms.",
        "Integrated machine-learning APIs to surface AI-powered diagnostic features.",
        "Worked directly with medical professionals to validate accuracy and compliance.",
      ],
      outcome:
        "A diagnostic workflow that put imaging review and AI suggestions into clinicians' hands on mobile, with a pipeline designed around medical-grade accuracy.",
    },
    links: [],
  },
  {
    slug: "mashrab-e-naab",
    title: "Mashrab-e-Naab",
    summary:
      "Live cross-platform app shipped to both the App Store and Google Play with real-time sync.",
    tags: ["Flutter", "Firebase", "iOS", "Android"],
    accent: "cyan",
    challengeId: "ch-ship-sequence",
    caseStudy: {
      problem:
        "A content-driven product needed to reach users on both iOS and Android with real-time data and reliable engagement tooling.",
      role: "Mobile engineer owning cross-platform delivery and release.",
      approach: [
        "Developed a single Flutter codebase targeting iOS and Android.",
        "Used Firebase for real-time data synchronization and backend services.",
        "Implemented user-engagement features and prepared production releases.",
        "Navigated the full App Store and Play Store submission and review process.",
      ],
      outcome:
        "A live application available on both major stores, running from one shared codebase.",
    },
    links: [],
  },
  {
    slug: "ai-chat-application",
    title: "AI-Powered Chat Application",
    summary:
      "Intelligent chat app integrating the OpenAI API with real-time messaging and NLP.",
    tags: ["Flutter", "OpenAI API", "Firebase", "Real-time"],
    accent: "purple",
    challengeId: "ch-prompt-bug",
    caseStudy: {
      problem:
        "Users wanted a conversational experience that felt instant while still leaning on large language models for natural-language understanding.",
      role: "Full-stack mobile engineer integrating LLMs into a real-time chat product.",
      approach: [
        "Integrated the OpenAI API for natural-language processing and responses.",
        "Built real-time messaging on top of Firebase.",
        "Balanced streaming responsiveness against model latency for smooth UX.",
        "Handled conversation state, retries, and graceful error fallbacks.",
      ],
      outcome:
        "A responsive AI chat experience that combined real-time messaging with LLM-powered replies.",
    },
    links: [],
  },
  {
    slug: "ecommerce-bookstore",
    title: "E-commerce Bookstore",
    summary:
      "Full-featured online bookstore with payments, inventory management, and reviews.",
    tags: ["Flutter", "Firebase", "E-commerce", "Payments"],
    accent: "gold",
    challengeId: "ch-checkout-bug",
    caseStudy: {
      problem:
        "A bookstore needed a complete digital storefront: browsing, cart, payments, inventory, and social proof through reviews.",
      role: "Mobile engineer building the storefront and commerce flows.",
      approach: [
        "Implemented catalog browsing, cart, and a payment-integrated checkout.",
        "Built inventory management to keep stock and listings in sync.",
        "Added a user reviews system to drive trust and engagement.",
        "Used Firebase for data, auth, and backend services.",
      ],
      outcome:
        "A working e-commerce experience covering the full purchase journey from discovery to checkout.",
    },
    links: [],
  },
  {
    slug: "driver-tracking",
    title: "Driver Tracking System",
    summary:
      "Real-time driver tracking with a Django backend, live location, and route optimization.",
    tags: ["Flutter", "Django", "GPS", "Real-time"],
    accent: "lime",
    challengeId: "ch-route-sequence",
    caseStudy: {
      problem:
        "Operations needed live visibility into driver locations plus smarter routing to keep deliveries efficient.",
      role: "Engineer across the Flutter client and Django backend.",
      approach: [
        "Streamed live GPS location updates from the mobile client.",
        "Built a Django backend to ingest, store, and serve tracking data.",
        "Implemented route-optimization features on top of the live feed.",
        "Focused on real-time reliability under intermittent connectivity.",
      ],
      outcome:
        "A real-time tracking system giving operators live driver positions and optimized routes.",
    },
    links: [],
  },
  {
    slug: "analytics-dashboard",
    title: "Analytics Dashboard",
    summary:
      "Web dashboard with data visualization, real-time analytics, and business intelligence.",
    tags: ["ReactJS", "NodeJS", "MongoDB", "Charts"],
    accent: "cyan",
    challengeId: "ch-query-quiz",
    caseStudy: {
      problem:
        "Stakeholders needed a single place to see business metrics update in real time and drill into trends.",
      role: "Full-stack web engineer building the dashboard end to end.",
      approach: [
        "Built a React frontend with rich, interactive data visualizations.",
        "Implemented a Node.js API layer over MongoDB.",
        "Delivered real-time analytics and business-intelligence views.",
        "Designed charts for clarity across many concurrent metrics.",
      ],
      outcome:
        "A comprehensive analytics dashboard turning raw data into real-time, decision-ready insight.",
    },
    links: [],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
