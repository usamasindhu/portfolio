// Experience timeline extracted from legacy/index.html (#experience).

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  /** Short one-liner used for the in-game NPC hover label. */
  blurb: string;
  highlights: string[];
}

export const experience: ExperienceEntry[] = [
  {
    id: "xrossapps",
    role: "Software Engineer",
    company: "XrossApps, Lahore",
    period: "March 2025 - Present",
    blurb: "Cross-platform product engineering with Flutter & React Native.",
    highlights: [
      "Integrated new technologies into existing systems, increasing capabilities and improving overall performance.",
      "Provide comprehensive mobile app development services to clients.",
      "Lead cross-platform development initiatives using Flutter and React Native.",
    ],
  },
  {
    id: "turing",
    role: "LLM Engineer",
    company: "Turing.com",
    period: "September 2024 - March 2025",
    blurb: "Improved and evaluated LLM output across multiple languages.",
    highlights: [
      "Reviewed and enhanced LLM-generated content for accuracy and quality.",
      "Provided critical feedback for optimizing AI-generated responses.",
      "Worked across multiple programming languages (C++, C, Dart, Python).",
      "Contributed to improving AI model performance and reliability.",
    ],
  },
  {
    id: "tibal",
    role: "Software Engineer",
    company: "Tib.Al",
    period: "June 2023 - July 2024",
    blurb: "Medical imaging + AI diagnostics on mobile and web.",
    highlights: [
      "Developed robust mobile and web applications, specializing in image processing and medical technologies.",
      "Engineered backend systems handling DICOM image processing and treatment suggestion algorithms.",
      "Implemented AI-powered medical diagnostic features using machine learning APIs.",
      "Collaborated with medical professionals to ensure accuracy and compliance.",
    ],
  },
  {
    id: "innovage",
    role: "Software Engineer",
    company: "Innovage.io",
    period: "June 2022 - July 2023",
    blurb: "Cross-platform apps, REST APIs, and cloud infrastructure.",
    highlights: [
      "Built cross-platform mobile apps and web applications using Flutter, NodeJS, and Firebase.",
      "Designed RESTful APIs and real-time database solutions.",
      "Implemented scalable cloud infrastructure on AWS and Firebase.",
      "Mentored junior developers and established best practices.",
    ],
  },
  {
    id: "freelance",
    role: "Freelance Software Engineer",
    company: "Fiverr & Upwork",
    period: "April 2020 - May 2022",
    blurb: "20+ delivered client projects with 5-star reviews.",
    highlights: [
      "Delivered 20+ client mini projects with high satisfaction rates.",
      "Managed end-to-end application development from conception to deployment.",
      "Built websites and mobile applications for diverse industries.",
      "Maintained strong client relationships and received consistent 5-star reviews.",
    ],
  },
];
