import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import InstallDrawer from "@/components/InstallDrawer";
import UpdatePrompt from "@/components/UpdatePrompt";
import JsonLd from "@/components/JsonLd";
import { getMarqueeTexts, getMarqueeStyle } from '@/app/actions';

export const metadata: Metadata = {
  other: {
    monetag: "b0d8c9f124a277da522f4d8e576697a3",
  },
};

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app";

const jsonLdOrganization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ResultSahulat",
  url: baseUrl,
  logo: `${baseUrl}/logo.svg`,
  description: "Find your BSEK (Karachi Board) & BIEK (Intermediate Board) exam results instantly.",
};

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ResultSahulat",
  url: baseUrl,
  description: "Board exam result finder for BSEK and BIEK students across Karachi.",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${baseUrl}/class9?name={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const [announcements, animStyle] = await Promise.all([
    getMarqueeTexts(),
    getMarqueeStyle(),
  ]);

  return (
    <>
      <Navbar announcements={announcements} animStyle={animStyle} />
      <main className="flex-1">{children}</main>
      <Footer />
      <BackToTop />
      <UpdatePrompt />
      <InstallDrawer />
      <JsonLd data={jsonLdOrganization} />
      <JsonLd data={jsonLdWebSite} />
    </>
  );
}
