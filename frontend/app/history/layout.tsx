import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search History - Recently Viewed Results",
  description:
    "View your recently searched board exam results and browse the local cache. Revisit previously fetched BSEK and BIEK results stored in your browser.",
};

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
