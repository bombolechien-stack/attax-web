// Matériel recommandé (26/11) : deux produits mis en avant, vendus sur Amazon par des liens d'affiliation.
// Le site n'affiche jamais le lien Amazon : il pointe vers une adresse courte d'attax.app (src/app/nothingwatch et
// src/app/cardio), qui redirige. Changer de produit ou de lien = changer une ligne ici.
// Obligation légale (et règle du programme Amazon) : la mention « lien affilié » reste affichée à côté des boutons.
//
// 04/12 — L'AMAZON DU PAYS DU JOUEUR : le pays vient de l'en-tête de Vercel (x-vercel-ip-country).
//  · France et pays servis par amazon.fr : le lien d'affiliation d'origine (tag heavybull-21).
//  · Pays qui ont leur propre Amazon : la fiche du produit sur cet Amazon (même référence ASIN) ; si un identifiant
//    d'affiliation est renseigné pour cet Amazon dans AMAZON_TAGS, il est ajouté au lien.
//  · Autres pays : amazon.com.
export const GEAR_LINKS = {
  nothingwatch: "https://link.amazon/B05T5MYYR", // CMF Watch 3 Pro (by Nothing) — amazon.fr, affilié
  cardio: "https://link.amazon/B05t9jgWf",       // moofit HW401, brassard cardio Bluetooth — amazon.fr, affilié
} as const;

export type GearKey = keyof typeof GEAR_LINKS;

/** Référence Amazon (ASIN) de chaque produit, la même sur les autres Amazon. */
const GEAR_ASIN: Record<GearKey, string> = {
  nothingwatch: "B0F66W6YVB",
  cardio: "B0B7J39WWG",
};

/** Pays → domaine Amazon (pays absent = amazon.com). FR, BE, LU, MC : amazon.fr (lien d'affiliation d'origine). */
const AMAZON_BY_COUNTRY: Record<string, string> = {
  FR: "amazon.fr", BE: "amazon.fr", LU: "amazon.fr", MC: "amazon.fr",
  DE: "amazon.de", AT: "amazon.de", CH: "amazon.de", LI: "amazon.de",
  ES: "amazon.es", PT: "amazon.es", AD: "amazon.es",
  IT: "amazon.it", SM: "amazon.it", VA: "amazon.it",
  NL: "amazon.nl", SE: "amazon.se", PL: "amazon.pl",
  GB: "amazon.co.uk", IE: "amazon.co.uk",
  US: "amazon.com", CA: "amazon.ca", MX: "amazon.com.mx", BR: "amazon.com.br",
  JP: "amazon.co.jp", IN: "amazon.in", AU: "amazon.com.au", SG: "amazon.sg",
  AE: "amazon.ae", SA: "amazon.sa", EG: "amazon.eg", TR: "amazon.com.tr",
};

/** Identifiants d'affiliation par Amazon (à renseigner quand le compte de cet Amazon existe), ex. "amazon.de": "xxx-21". */
const AMAZON_TAGS: Record<string, string> = {};

export function gearUrl(key: GearKey, country: string | null | undefined): string {
  const domain = AMAZON_BY_COUNTRY[(country ?? "").toUpperCase()] ?? "amazon.com";
  if (domain === "amazon.fr") return GEAR_LINKS[key];
  const tag = AMAZON_TAGS[domain];
  return `https://www.${domain}/dp/${GEAR_ASIN[key]}${tag ? `?tag=${encodeURIComponent(tag)}` : ""}`;
}

/** Réponse de redirection d'une adresse courte : non indexée, jamais gardée en cache (le lien peut changer). */
export function gearRedirect(key: GearKey, req?: Request) {
  const country = req?.headers.get("x-vercel-ip-country") ?? null;
  return new Response(null, { status: 302, headers: { Location: gearUrl(key, country), "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
}
