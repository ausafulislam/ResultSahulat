import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Class 12 Result Finder - BIEK HSC Part II",
  description:
    "Search BIEK Class 12 (HSC Part II / Second Year) exam results by roll number or name. Filter by faculty — Pre-Medical, Pre-Engineering, Commerce, Humanities, Science General.",
};

export default function Class12Layout({ children }: { children: React.ReactNode }) {
  return children;
}
