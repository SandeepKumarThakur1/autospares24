import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { StoreProvider } from "@/components/cart/store-provider";
import "./globals.css";

const fira = localFont({
  variable: "--font-fira",
  display: "swap",
  src: [
    { path: "./fonts/FiraSans-Regular.woff2", weight: "400" },
    { path: "./fonts/FiraSans-Medium.woff2", weight: "500" },
    { path: "./fonts/FiraSans-SemiBold.woff2", weight: "600" },
    { path: "./fonts/FiraSans-Bold.woff2", weight: "700" },
    { path: "./fonts/FiraSans-ExtraBold.woff2", weight: "800" },
    { path: "./fonts/FiraSans-BoldItalic.woff2", weight: "700", style: "italic" },
    { path: "./fonts/FiraSans-ExtraBoldItalic.woff2", weight: "800", style: "italic" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://autospares24.com"),
  title: { default: "Auto Spares 24 — Car parts that fit your vehicle", template: "%s · Auto Spares 24" },
  description: "Select your vehicle, see compatible used, new and refurbished car parts from verified sellers, and buy the correct part.",
  applicationName: "Auto Spares 24",
  openGraph: { siteName: "Auto Spares 24", type: "website", url: "https://autospares24.com" },
};

export const viewport: Viewport = { themeColor: "#0b1a2e", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // All pages read live data from PostgreSQL, so render them per request
  // (this also keeps `next build` from needing a database connection).
  await connection();
  return (
    <html lang="en" className={`${fira.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
