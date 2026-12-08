"use client";
// Confirmation de l'adresse e-mail (lien de l'e-mail « Confirme ton compte Attax »), 08/12/2026.
// Avant : le lien Supabase renvoyait vers attax://callback → page BLANCHE sur ordinateur (le lien ne s'ouvre que dans
// l'app). Le modèle d'e-mail Supabase « Confirm signup » envoie maintenant vers
//   https://attax.app/confirm?token_hash={{ .TokenHash }}&type=email
// Cette page valide le jeton et dit clairement que l'adresse est confirmée, sur ordinateur comme sur téléphone.
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useLang } from "@/lib/i18n";
import { SitePage } from "@/components/site/Site";

const supabase = createClient(
  "https://huxwznrgxnarxmuaugse.supabase.co",
  // Clé PUBLIQUE (anon), déjà présente dans l'app.
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1eHd6bnJneG5hcnhtdWF1Z3NlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0Mjg5NTUsImV4cCI6MjA5MjAwNDk1NX0.GMta0IicYr8QbI7BK3xtBcrDWVCxhFRjJ6kxffVBJGc",
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
);

const TXT = {
  fr: {
    checking: "Confirmation de ton adresse…",
    done: "Adresse confirmée ✅",
    doneSub: "Ton compte Attax est activé. Retourne dans l'app et connecte-toi avec ton e-mail et ton mot de passe.",
    open: "Ouvrir Attax",
    invalid: "Ce lien n'est plus valide (déjà utilisé ou expiré).",
    invalidSub: "Si tu as déjà cliqué dessus, ton adresse est sans doute confirmée : connecte-toi dans l'app. Sinon, l'app te proposera de renvoyer un lien.",
  },
  en: {
    checking: "Confirming your email…",
    done: "Email confirmed ✅",
    doneSub: "Your Attax account is active. Go back to the app and log in with your email and password.",
    open: "Open Attax",
    invalid: "This link is no longer valid (already used or expired).",
    invalidSub: "If you already clicked it, your email is probably confirmed: log in from the app. Otherwise, the app will offer to send a new link.",
  },
};

export default function ConfirmEmailPage() {
  const { lang } = useLang();
  const t = TXT[lang === "fr" ? "fr" : "en"];
  const [state, setState] = useState<"checking" | "done" | "invalid">("checking");
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    setMobile(/android|iphone|ipad|ipod/i.test(navigator.userAgent));
    const q = new URLSearchParams(window.location.search);
    const tokenHash = q.get("token_hash");
    const type = (q.get("type") === "signup" ? "signup" : "email") as "signup" | "email";
    if (!tokenHash) { setState("invalid"); return; }
    supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      .then(async ({ error }) => {
        // La session ouverte ici ne sert à rien sur le site : on la referme (le joueur se connecte dans l'app).
        await supabase.auth.signOut().catch(() => {});
        setState(error ? "invalid" : "done");
      })
      .catch(() => setState("invalid"));
  }, []);

  return (
    <SitePage>
      <div className="sp-fn">
        <div className="sp-fn-card">
          <p className="st6-kick">ATTAX</p>
          {state === "checking" ? (
            <p className="sp-fn-p" style={{ margin: 0 }}>{t.checking}</p>
          ) : (
            <>
              <h1 className="sp-fn-h">{state === "done" ? t.done : t.invalid}</h1>
              <p className="sp-fn-p" style={{ margin: 0 }}>{state === "done" ? t.doneSub : t.invalidSub}</p>
              {mobile && (
                <a className="h7-btn h7-btn-ink sp-btn-full" href="attax://login" style={{ marginTop: 18, textAlign: "center" }}>{t.open}</a>
              )}
            </>
          )}
        </div>
      </div>
    </SitePage>
  );
}
