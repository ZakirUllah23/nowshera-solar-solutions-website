import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { SITE_IMAGES } from "@/config/siteImages";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nowshera Solar Solutions | Tier-1 Wholesale & EPC",
  description: "Direct wholesale solar distributor & EPC firm in Nowshera, KPK.",
  icons: {
    icon: SITE_IMAGES.logo,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
