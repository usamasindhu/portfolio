import type { Metadata } from "next";
import { FallbackShell } from "@/components/content/FallbackShell";
import { ContactContent } from "@/components/content/PortfolioContent";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Usama Ishfaq — email, resume, and scheduling.",
};

export default function ContactPage() {
  return (
    <FallbackShell title="Contact" subtitle="The Gate Out" accent="#7c3aed">
      <ContactContent />
    </FallbackShell>
  );
}
