import PrivacyContent from "@/components/Legal/PrivacyContent";
import { Metadata } from "next";
import { BASE_URL } from "@/utils/seoHelpers";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how Gyanvora collects, uses, and protects your personal information. Your privacy is our priority.",
  alternates: {
    canonical: `${BASE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Policy | Gyanvora",
    description: "Our commitment to protecting your privacy at Gyanvora.",
    url: `${BASE_URL}/privacy`,
  },
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
