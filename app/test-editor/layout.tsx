import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editor Test",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TestEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

