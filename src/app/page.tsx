import type { Metadata } from "next";
import { localMeta, reqLang } from "@/lib/seo";
import ComingSoonGate from "@/components/ComingSoonGate";
import { siteLocked } from "@/lib/gate";
import Hero from "@/components/home/Hero";
import Opponent6 from "@/components/home/Opponent6";
import Workout6 from "@/components/home/Workout6";
import DailyMatch from "@/components/home/DailyMatch";
import CardTwist6 from "@/components/home/CardTwist6";
import LeagueTable from "@/components/home/LeagueTable";
import InfoSection from "@/components/live/InfoSection";
import FeaturesGrid from "@/components/live/FeaturesGrid";
import ArenaSection from "@/components/live/ArenaSection";
import PrivacyStrip from "@/components/live/PrivacyStrip";
import FAQ from "@/components/live/FAQ";
import MidCta from "@/components/live/MidCta";
import Beyond7 from "@/components/home/Beyond7";
import ClubsBand from "@/components/home/ClubsBand";
import { LIVE } from "@/lib/liveCopy";
import "./home-p5.css";

const EN_META: Metadata = {
  title: "Attax: Sport is now a game.",
  description:
    "Attax turns your real workouts into daily duels: leagues of 8, 7 rounds per match, 12 tactical cards and Fight Night every evening at 9:30 PM. Free on iPhone & Android.",
  alternates: { canonical: "https://attax.app" },
};
// Site fermé (page d'attente) : titre et description MYSTÉRIEUX (rien sur les duels, cartes, rounds ou 21h30).
const LOCKED_META = {
  en: { title: "Attax: Sport is now a game", description: "Every workout counts. Every step counts. A rival is waiting. Your watch counts your workouts, Attax turns them into a competition. Coming soon." },
  fr: { title: "Attax : Le sport devient un jeu", description: "Chaque séance compte. Chaque pas compte. Un rival t'attend. Ta montre compte tes séances, Attax en fait une compétition. Bientôt." },
};
export async function generateMetadata(): Promise<Metadata> {
  if (!(await siteLocked())) return localMeta("/", EN_META);
  const m = await localMeta("/", EN_META), t = LOCKED_META[await reqLang()];
  return { ...m, title: { absolute: t.title }, description: t.description,
    openGraph: { ...m.openGraph, title: t.title, description: t.description },
    twitter: { ...m.twitter, title: t.title, description: t.description } };
}

// Site fermé : qui est Attax, pour Google (sans rien dévoiler du jeu, sans les liens des stores).
const lockedSchemaFor = (lang: "en" | "fr") => [
  { "@context": "https://schema.org", "@type": "Organization", name: "Attax", legalName: "ATTAX SAS", url: "https://attax.app",
    logo: "https://attax.app/images/android-chrome-512x512.png", sameAs: ["https://instagram.com/playattax", "https://tiktok.com/@playattax"] },
  { "@context": "https://schema.org", "@type": "WebSite", name: "Attax", alternateName: ["Attax App", "attax.app"], url: "https://attax.app/", inLanguage: lang },
  { "@context": "https://schema.org", "@type": "MobileApplication", name: "Attax", operatingSystem: "iOS, Android", applicationCategory: "SportsApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, description: LOCKED_META[lang].description, url: "https://attax.app",
    publisher: { "@type": "Organization", name: "ATTAX SAS" } },
];

const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  inLanguage: ["en", "fr", "es", "pt-BR", "de", "nl", "it", "sv", "fi", "da", "ru", "hi", "ar", "ja", "zh-Hans"],
  name: "Attax",
  applicationCategory: "HealthApplication",
  operatingSystem: "iOS, Android",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Attax turns your real workouts into daily duels: leagues of 8, 7 rounds per match, 12 tactical cards and Fight Night every evening at 9:30 PM. Free on iPhone & Android.",
  url: "https://attax.app",
  downloadUrl: "https://attax.app/download",
};

// Données structurées = exactement les questions affichées sur l'accueil (FAQ.tsx), en anglais.
const faqSchemaFor = (lang: "en" | "fr") => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: lang,
  mainEntity: LIVE[lang].faq.items.map((it) => ({
    "@type": "Question",
    name: it.q,
    acceptedAnswer: { "@type": "Answer", text: it.a },
  })),
});

export default async function HomePage() {
  const lang = await reqLang();
  // Site fermé : seule la page d'attente part (le contenu du site n'est pas envoyé, même caché).
  if (await siteLocked()) return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(lockedSchemaFor(lang)) }} />
      <ComingSoonGate locked lang={lang} />
    </>
  );
  const faqSchema = faqSchemaFor(lang);
  return (
    <ComingSoonGate locked={false} lang={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* Structure validée le 21/11 : l'histoire d'une journée de match de Johnny contre Sophie, en 7 écrans. Hero ->
          l'adversaire du jour -> la séance devient des points -> 7 rounds -> une carte peut tout renverser (et le vainqueur) ->
          grimpe dans ta ligue -> télécharger ; puis une FAQ courte. Les règles détaillées vivent dans la FAQ et Comment ça marche. */}
      {/* Hero, puis « L'idée » telle qu'en ligne (master), puis les 5 chapitres de l'histoire, puis les sections du site en
          ligne (Fonctionnalités, L'arène, Tes données, FAQ) et la bande « Télécharger » du pied de page, comme en ligne. */}
      {/* Passe 7 (21/11) : une seule page harmonisée, fond de l'app partout (#EEF1F7), sections reprises du site en ligne
          remises dans le système des chapitres (classes .h7-* de home-p5.css). */}
      <div className="pm p5 h7-page">
      <Hero />
      <InfoSection />
      <Opponent6 />
      <Workout6 />
      <DailyMatch />
      <CardTwist6 />
      <LeagueTable />
      <Beyond7 />
      <MidCta />
      <ClubsBand />
      <FeaturesGrid />
      <FAQ />
      <PrivacyStrip />
      <ArenaSection />
      </div>
    </ComingSoonGate>
  );
}
