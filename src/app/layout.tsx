import type { Metadata } from "next";
import { Sora, DM_Sans } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const sora = Sora({
  variable: "--font-head",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://projectgenie.ai"),
  title: {
    default: "ProjectGenie — AI Academic Platform for Nigerian Students",
    template: "%s | ProjectGenie",
  },
  description:
    "AI-powered academic writing platform for Nigerian university students. Write theses, assignments, research proposals with Claude AI. APA/MLA/Harvard referencing.",
  keywords: [
    "AI writing",
    "thesis generator",
    "academic writing",
    "Nigerian universities",
    "UNILAG",
    "OAU",
    "UI",
    "thesis help",
    "assignment help",
    "research proposal",
  ],
  authors: [{ name: "ProjectGenie" }],
  creator: "ProjectGenie",
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://projectgenie.ai",
    siteName: "ProjectGenie",
    title: "ProjectGenie — AI Academic Platform",
    description:
      "Write your thesis, projects & assignments with AI precision. Adapted for Nigerian university standards.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ProjectGenie — AI Academic Platform",
    description:
      "Write your thesis, projects & assignments with AI precision. Adapted for Nigerian university standards.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: "index, follow",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable}`}>
      <body className="min-h-full flex flex-col antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}