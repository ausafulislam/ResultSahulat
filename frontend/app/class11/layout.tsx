import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Class 11 Result Finder - BIEK HSC Part I",
  description:
    "Search BIEK Class 11 (HSC Part I / First Year) exam results by roll number or name. Filter by faculty — Pre-Medical, Pre-Engineering, Commerce, Humanities, Science General.",
};

export default function Class11Layout({ children }: { children: React.ReactNode }) {
  return children;
}
