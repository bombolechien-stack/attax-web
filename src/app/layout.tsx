import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import ScrollNav from "@/components/ScrollNav";
import Footer from "@/components/Footer";
import Banner from "@/components/Banner";
import ScrollProgress from "@/components/ScrollProgress";
import CookieConsent from "@/components/CookieConsent";
import ScrollToTop from "@/components/ScrollToTop";
import { LangProvider } from "@/lib/i18n";
import { reqLang } from "@/lib/seo";
import { siteLocked } from "@/lib/gate";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

// Manrope = la police de l'app (écrans de match reproduits sur le site : rounds, PV, timeline)
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

// Typos des pins réseaux sociaux (titres des héros)
const interTight = localFont({
  src: [
    { path: "./fonts/inter-tight-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/inter-tight-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-tight",
  display: "swap",
});
const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});
const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

const BASE_URL = "https://attax.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Attax: Sport is now a game.",
    template: "%s | Attax",
  },
  description:
    "Attax turns your real workouts into daily duels: heart rate and steps become points, leagues of 8, strategy cards and a verdict every night at 9:30 PM. Free on iPhone & Android.",
  keywords: [
    "fitness game",
    "competitive fitness",
    "fitness app",
    "Apple Health game",
    "Health Connect game",
    "fitness competition",
    "workout game",
    "fitness gamification",
    "activity tracker competition",
  ],
  authors: [{ name: "Attax", url: BASE_URL }],
  creator: "Attax",
  publisher: "Attax",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: "Attax",
    title: "Attax: Sport is now a game.",
    description:
      "Attax turns your real workouts into daily duels: heart rate and steps become points, leagues of 8, strategy cards and a verdict every night at 9:30 PM. Free on iPhone & Android.",
    url: BASE_URL,
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Attax: Sport is now a game.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@playattax",
    creator: "@playattax",
    title: "Attax: Sport is now a game.",
    description:
      "Attax turns your real workouts into daily duels: heart rate and steps become points, leagues of 8, strategy cards and a verdict every night at 9:30 PM. Free on iPhone & Android.",
    images: ["/images/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: "/images/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/images/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/favicon.ico", type: "image/x-icon" },
    ],
    apple: "/images/apple-touch-icon.png",
    other: [
      { rel: "icon", url: "/images/android-chrome-192x192.png", sizes: "192x192" },
      { rel: "icon", url: "/images/android-chrome-512x512.png", sizes: "512x512" },
    ],
  },
  alternates: { canonical: BASE_URL },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // « /fr/… » = français dès le serveur (src/middleware.ts) : le HTML servi est dans la bonne langue.
  const lang = await reqLang();
  // Site fermé : ni bannière, ni menu, ni pied de page (leurs liens dévoileraient les pages du site).
  const locked = await siteLocked();
  return (
    <html lang={lang} className={`${jakarta.variable} ${interTight.variable} ${instrumentSerif.variable} ${plexMono.variable} ${manrope.variable}`}>
      <body
        style={{
          fontFamily: "var(--font-jakarta), -apple-system, BlinkMacSystemFont, sans-serif",
          margin: 0,
          padding: 0,
          backgroundColor: "#ffffff",
          color: "#1a1a1a",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <LangProvider initial={lang}>
          <ScrollProgress />
          <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 9, pointerEvents: "none", backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent calc(16.666% - 0.5px), rgba(255,255,255,0.032) calc(16.666% - 0.5px), rgba(255,255,255,0.032) 16.666%)" }} />
          <ScrollToTop />
          {!locked && <Banner />}
          {!locked && <ScrollNav />}
          <main style={{ flex: 1, margin: 0, padding: 0 }}>{children}</main>
          {!locked && <Footer />}
          <CookieConsent />
        </LangProvider>
      </body>
    </html>
  );
}
