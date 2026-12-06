import TermsContent from "@/components/Legal/TermsContent";
import { Metadata } from "next";
import { BASE_URL } from "@/utils/seoHelpers";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the terms and conditions for using the Gyanvora website and services.",
  alternates: {
    canonical: `${BASE_URL}/terms`,
  },
  openGraph: {
    title: "Terms of Service | Gyanvora",
    description: "Terms and conditions for Gyanvora.",
    url: `${BASE_URL}/terms`,
  },
};

export default function TermsPage() {
  return <TermsContent />;
}
