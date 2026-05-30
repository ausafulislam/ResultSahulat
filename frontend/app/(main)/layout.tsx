import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import InstallDrawer from "@/components/InstallDrawer";
import UpdatePrompt from "@/components/UpdatePrompt";
import JsonLd from "@/components/JsonLd";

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
      urlTemplate: `${baseUrl}/class{9,10,11,12}`,
    },
    "query-input": "required name=rollNo",
  },
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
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
