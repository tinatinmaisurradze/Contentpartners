import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL, description = "ანი და მეგი. ვიღებთ და ვამონტაჟებთ მოკლე ვიდეოებს ბიზნესისთვის.";
export const metadata: Metadata = {
  metadataBase: site ? new URL(site.startsWith("http") ? site : `https://${site}`) : undefined,
  title: "Content Partners", description, openGraph: { title: "Content Partners", description, images: ["/share.jpg"], locale: "ka_GE", type: "website" }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#C6D8EA", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ka" suppressHydrationWarning>
      <head><link rel="preload" as="font" href="/fonts/studio-georgian.woff2" type="font/woff2" crossOrigin="" /></head>
      <body>{children}</body>
    </html>
  );
}
