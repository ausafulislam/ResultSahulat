import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import InstallDrawer from "@/components/InstallDrawer";
import JsonLd from "@/components/JsonLd";
import { PwaProvider } from "@/lib/pwa";

// vercel Analytics 
import { Analytics } from '@vercel/analytics/next';


const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

const year = new Date().getFullYear();

export const metadata: Metadata = {
  title: {
    default: `ResultSahulat - Result Finder | BSEK & BIEK Board Exam Results ${year}`,
    template: "%s | ResultSahulat",
  },
  description:
    "Find your BSEK (Karachi Board) & BIEK (Intermediate Board) exam results instantly. Search by roll number, name, or institute code. Class 9, 10, 11, 12 results for SSC, HSC Part 1 & 2.",
  keywords: [
    "ResultSahulat",
    "Result Finder",
    "Board Sahulat",
    "BSEK results",
    "BIEK results",
    "Karachi Board results",
    `SSC result ${year}`,
    `HSC result ${year}`,
    "class 9 result",
    "class 10 result",
    "class 11 result",
    "class 12 result",
    "matric result",
    "board sahulat",
    "intermediate result",
    "board exam results Pakistan",
    "result by roll number",
    "result by name",
    "result by institute",
  ],
  authors: [{ name: "ResultSahulat" }],
  creator: "ResultSahulat",
  publisher: "ResultSahulat",
  formatDetection: { telephone: false },
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app"),
  openGraph: {
    title: "ResultSahulat - Result Finder | BSEK & BIEK Board Exam Results",
    description:
      "Find your BSEK & BIEK board exam results instantly. Search by roll number, name, or institute code for Class 9, 10, 11, 12.",
    url: process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app",
    siteName: "ResultSahulat",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ResultSahulat - Result Finder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ResultSahulat - Result Finder",
    description:
      "Find your BSEK & BIEK board exam results instantly. Search by roll number, name, or institute code.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "",
  },
  icons: {
    icon: "/favicon/favicon.ico",
    shortcut: "/favicon/favicon.ico",
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [
      { rel: "icon", url: "/favicon/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { rel: "icon", url: "/favicon/favicon.svg", type: "image/svg+xml" },
    ],
  },
  appleWebApp: { title: "ResultSahulat", capable: true, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

const jsonLdOrganization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ResultSahulat",
  url: process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app",
  logo: `${process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app"}/logo.svg`,
  description: "Find your BSEK (Karachi Board) & BIEK (Intermediate Board) exam results instantly.",
};

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ResultSahulat",
  url: process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app",
  description: "Board exam result finder for BSEK and BIEK students across Karachi.",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${process.env.NEXT_PUBLIC_BASE_URL || "https://resultsahulat.vercel.app"}/class{9,10,11,12}`,
    },
    "query-input": "required name=rollNo",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-sans antialiased min-h-dvh flex flex-col" style={{ fontFamily: 'var(--font-poppins)' }} suppressHydrationWarning>
        <PwaProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTop />
          <InstallDrawer />
          <JsonLd data={jsonLdOrganization} />
          <JsonLd data={jsonLdWebSite} />
        </PwaProvider>

          <Analytics />

      </body>
    </html>
  );
}
