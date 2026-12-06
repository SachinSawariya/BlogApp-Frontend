import { Metadata } from "next";
import { BASE_URL } from "@/utils/seoHelpers";

export const metadata: Metadata = {
  title: "Site Map",
  description: "Navigate through all pages and sections of Gyanvora website.",
  alternates: {
    canonical: `${BASE_URL}/site-map`,
  },
  openGraph: {
    title: "Site Map | Gyanvora",
    description: "Navigate through all pages and sections of Gyanvora website.",
    url: `${BASE_URL}/site-map`,
  },
};

export default function SiteMapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

