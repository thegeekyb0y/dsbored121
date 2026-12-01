import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { Lexend_Deca, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./provider";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const Lexend = Lexend_Deca({
  weight: "300",
  subsets: ["latin"],
  variable: "--font-lexend",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b4a7a" },
    { media: "(prefers-color-scheme: dark)", color: "#04101c" },
  ],
};

export const metadata: Metadata = {
  title: "Kraked - Study Together, Stay Focused",
  description:
    "Join thousands of students tracking their progress, competing in study rooms, and mastering their time with Kraked.",
  appleWebApp: {
    capable: true,
    title: "Kraked",
    statusBarStyle: "default",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://kraked.vercel.app"
  ),
  openGraph: {
    title: "Kraked - Study Together, Stay Focused",
    description:
      "Join thousands of students tracking their progress, competing in study rooms, and mastering their time with Kraked.",
    url: "/",
    siteName: "Kraked",
    images: [
      {
        url: "/og-image.png", // Your OG image path
        width: 1200,
        height: 630,
        alt: "Kraked - Study Together Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kraked - Study Together, Stay Focused",
    description:
      "Join thousands of students tracking their progress, competing in study rooms, and mastering their time with Kraked.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The CSP nonce is generated per request, so every page must be rendered per
  // request; a build-time prerender would ship script tags without a nonce.
  const theme = (await cookies()).get("theme")?.value;
  await connection();

  return (
    <html
      lang="en"
      data-theme={theme === "dark" ? "dark" : "light"}
      className={[
        "scroll-smooth motion-reduce:scroll-auto",
        theme === "dark" ? "dark" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <body
        className={`${manrope.variable} ${Lexend.variable} font-sans antialiased`}
      >
        <Providers>
          {children}
          <Analytics />
          <SpeedInsights />
        </Providers>
      </body>
    </html>
  );
}
