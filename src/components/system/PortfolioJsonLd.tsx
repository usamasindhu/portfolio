import { profile } from "@/content/profile";
import { skills } from "@/content/skills";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://usamaishfaq.com";

/** Person + WebSite structured data for rich search results. */
export function PortfolioJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.title,
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    alumniOf: profile.education,
    image: profile.avatarUrl,
    knowsAbout: skills.map((s) => s.name),
    sameAs: profile.socials.filter((s) => s.verified).map((s) => s.url),
    description: profile.tagline,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
