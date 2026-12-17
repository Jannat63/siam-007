import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-serif-4";
import "@/styles/globals.css";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@/components/seo/Analytics";
import { BRAND, SITE_URL } from "@/lib/seo";

const defaultTitle = "SEO Expert in Bangladesh | Siam Samin | AEO & GEO Consultant";
const defaultDescription =
  "Siam Samin helps businesses improve Google rankings and AI visibility, attracting qualified traffic, leads and sales.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: defaultTitle, template: `%s | ${BRAND}` },
  description: defaultDescription,
  applicationName: BRAND,
  authors: [{ name: BRAND, url: SITE_URL }],
  openGraph: { siteName: BRAND, locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = {
  themeColor: "#eef1ec",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
