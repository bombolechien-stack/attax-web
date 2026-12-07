// Relais vers la fonction Supabase club_screen (07/12/2026) : l'adresse du visiteur + le secret partage
// CLUB_SCREEN_RELAY_SECRET (a definir dans Vercel ET dans les secrets de la fonction Supabase, meme valeur). La fonction
// ne croit l'adresse transmise que si le secret correspond ; sinon elle compte les essais sur l'adresse de Vercel.
import type { NextRequest } from "next/server";

/** L'adresse du visiteur, telle que Vercel la pose (non falsifiable par le visiteur sur Vercel). */
export function visitorIp(req: NextRequest): string {
  return (req.headers.get("x-real-ip") ?? "").trim() || (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
}
/** En-tetes pour la fonction : l'adresse du visiteur + le secret partage (rien si le secret n'est pas configure). */
export function relayHeaders(req: NextRequest): Record<string, string> {
  const secret = process.env.CLUB_SCREEN_RELAY_SECRET ?? "";
  const ip = visitorIp(req);
  return secret && ip ? { "x-club-screen-relay": secret, "x-club-screen-ip": ip } : {};
}

