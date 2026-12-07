// attax.app/club-screen/data?code=ABC123 : les donnees de l'ecran de salle anime (JSON), relayees depuis la fonction
// Supabase club_screen (?format=json). Pseudos, photos, points du classement, duels d'hier (gagnant, perdants, points
// gagnes). Aucune donnee de sante, aucun pts. ?code=DEMO : un club d'exemple.
// 07/12 :
//  - LIMITE D'ESSAIS PAR TELE : la fonction compte les codes faux par adresse IP. Appelee d'ici, elle ne voyait que
//    l'adresse de Vercel (commune a toutes les teles). On lui transmet l'adresse du visiteur (x-real-ip / x-forwarded-for,
//    posees par Vercel) avec le secret partage CLUB_SCREEN_RELAY_SECRET : variable d'environnement a definir ICI (Vercel)
//    ET dans les secrets de la fonction Supabase (meme valeur). Sans le secret, la fonction ignore l'adresse transmise.
//  - TOUJOURS du JSON, avec un code d'erreur net : not_found (404), too_many_attempts (429), unavailable (502/503).
//  - CACHE : la reponse d'un club est gardee 60 s par le CDN de Vercel (s-maxage) pour toutes les teles du meme club,
//    et resservie jusqu'a 5 min pendant qu'elle se recharge : des milliers d'ecrans ne frappent pas la base.
import { NextRequest } from "next/server";
import { relayHeaders } from "../relay";

const SOURCE = "https://huxwznrgxnarxmuaugse.supabase.co/functions/v1/club_screen";
const BASE_HEAD = { "Content-Type": "application/json; charset=utf-8", "X-Robots-Tag": "noindex" };
const JSON_HEAD = { ...BASE_HEAD, "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=240" };
const NO_STORE = { ...BASE_HEAD, "Cache-Control": "no-store" };
const out = (body: unknown, status: number, head: Record<string, string>) => new Response(JSON.stringify(body), { status, headers: head });

const NAMES = ["Gui", "Sophie", "Morgan", "Casey", "Tom_R", "Inès", "Max_B", "Sora_K", "Léa", "Yanis", "Chloé_V", "Noah", "Jade", "Malik", "Emma_D", "Hugo"];
function demo() {
  const d = new Date();
  return {
    name: "Iron House", code: "DEMO42", logo_url: null, members: 42,
    season_key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
    goal: { target: 600000, total: 412380 },
    rows: NAMES.map((username, i) => ({ rank: i + 1, username, avatar_url: null, points: Math.max(2, 31 - i * 2), wins: Math.max(1, 20 - i) })),
    yesterday: [
      { winner: "Sophie", losers: ["Tom_R"], points: 1 },
      { winner: "Morgan", losers: ["Inès", "Léa"], points: 2 },
      { winner: "Gui", losers: ["Casey"], points: 1 },
      { winner: "Max_B", losers: ["Yanis"], points: 1 },
      { winner: "Chloé_V", losers: ["Noah"], points: 1 },
      { winner: "Jade", losers: ["Malik", "Hugo"], points: 2 },
      { winner: "Sora_K", losers: ["Emma_D"], points: 1 },
      { winner: "Casey", losers: ["Léa"], points: 1 },
      { winner: "Tom_R", losers: ["Inès"], points: 1 },
    ],
  };
}

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6);
  if (code === "DEMO") return out(demo(), 200, JSON_HEAD);
  if (code.length !== 6) return out({ error: "not_found" }, 404, JSON_HEAD);
  try {
    const r = await fetch(`${SOURCE}?code=${code}&format=json`, { cache: "no-store", headers: relayHeaders(req), signal: AbortSignal.timeout(15000) });
    const t = await r.text();
    let j: any = null;
    try { j = JSON.parse(t); } catch {}
    if (!j || typeof j !== "object") throw new Error("pas du JSON"); // fonction pas encore redeployee (page HTML)
    if (r.ok && !j.error) return out(j, 200, JSON_HEAD);
    // Club introuvable : gardé 60 s aussi (une télé sur un mauvais code ne relance pas la fonction à chaque fois).
    if (r.status === 404 || j.error === "not_found" || j.error === "bad_code") return out({ error: "not_found" }, 404, JSON_HEAD);
    if (r.status === 429 || j.error === "too_many_attempts") return out({ error: "too_many_attempts" }, 429, { ...NO_STORE, "Retry-After": "600" });
    throw new Error(`statut ${r.status}`);
  } catch {
    return out({ error: "unavailable" }, 502, NO_STORE);
  }
}
