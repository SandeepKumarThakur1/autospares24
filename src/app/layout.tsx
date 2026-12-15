import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { connection } from "next/server";
import { StoreProvider } from "@/components/cart/store-provider";
import "./globals.css";

// Option 2 fonts: Barlow for text, Barlow Condensed for headings and prices.
const barlow = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-barlow", display: "swap" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700", "800"], variable: "--font-barlow-condensed", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://autospares24.com"),
  title: { default: "Auto Spares 24 — Car parts that fit your vehicle", template: "%s · Auto Spares 24" },
  description: "Select your vehicle, see compatible used, new and refurbished car parts from verified sellers, and buy the correct part.",
  applicationName: "Auto Spares 24",
  openGraph: { siteName: "Auto Spares 24", type: "website", url: "https://autospares24.com" },
};

export const viewport: Viewport = { themeColor: "#111418", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // All pages read live data from PostgreSQL, so render them per request
  // (this also keeps `next build` from needing a database connection).
  await connection();
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
