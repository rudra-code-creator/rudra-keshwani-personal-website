import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { EasterEggFX } from "@/components/EasterEggFX";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SiteShell } from "@/components/SiteShell";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getAllPosts } from "@/lib/blog";
import "./themes.css";
import "./secret-themes.css";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    const withProtocol = raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
    try {
      return new URL(withProtocol);
    } catch {
      /* fall through */
    }
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  title: "Rudra Keshwani (The TIBER guy) — student technologist",
  description:
    "Cofounder @ unpaste.ai · VC research @ SH1P · Intern @ Chatstat · Secretary @ QUT TECH. TIBER: Technology, Innovation, Business, Entrepreneurship, Research. Brisbane, Australia.",
  metadataBase: resolveMetadataBase(),
  openGraph: {
    title: "Rudra Keshwani (The TIBER guy)",
    description:
      "Student technologist · DevOps, cloud, infrastructure · Brisbane · Open to work.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rudra Keshwani",
    description:
      "The TIBER guy · Builder · Brisbane · Technology, Innovation, Business, Entrepreneurship, Research.",
    creator: "@rudrakesh123",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const blogPosts = getAllPosts().map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
  }));

  return (
    <html lang="en" className={jetbrainsMono.variable} suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider>
          <CommandPaletteProvider blogPosts={blogPosts}>
            <SiteShell>{children}</SiteShell>
            <EasterEggFX />
          </CommandPaletteProvider>
          <SiteAnalytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
