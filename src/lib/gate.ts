// SITE FERMÉ AVANT LE LANCEMENT (30/11/2026) : décidé CÔTÉ SERVEUR, pour que la page servie (et lue par Google) soit
// la page d'attente complète — et rien d'autre : ni le menu, ni le pied de page, ni le contenu du site dans le code.
//   · playattax.com : toujours fermé (domaine de pré-lancement, liste d'attente seule) ;
//   · attax.app : fermé, sauf pour qui a déverrouillé l'aperçu (cookie posé par la page d'attente, 5 clics sur le logo).
// À l'ouverture officielle : passer SITE_OPEN à true (et retirer le verrou de src/middleware.ts).
import { cookies, headers } from "next/headers";

export const SITE_OPEN = false;
export const PREVIEW_COOKIE = "attax_preview_unlocked";

/** La requête voit-elle la page d'attente (site fermé) ? */
export async function siteLocked(): Promise<boolean> {
  if ((await headers()).get("host")?.includes("playattax")) return true;
  if (SITE_OPEN) return false;
  return (await cookies()).get(PREVIEW_COOKIE)?.value !== "1";
}
