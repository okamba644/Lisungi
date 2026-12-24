"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { SERVEUR, appeler, type CompteServeur } from "@/lib/serveur";
import { annoncer } from "./Annonce";

/** Une notification vient d’arriver : les listes affichées se relisent. */
export const NOUVEAU = "lisungi:nouveau";

/** `undefined` : on ne sait pas encore. `null` : personne n’est connecté. */
type Etat = { compte: CompteServeur | null | undefined; changer: (c: CompteServeur | null) => void };
const Contexte = createContext<Etat>({ compte: undefined, changer: () => {} });
export const useSession = () => useContext(Contexte);

export function Session({ children }: { children: ReactNode }) {
  const [compte, changer] = useState<CompteServeur | null>();
  const chemin = usePathname();
  // Relu à chaque page : une validation ou une nouvelle notification apparaît tout de suite.
  useEffect(() => {
    if (!SERVEUR) return;
    let actuel = true;
    appeler<{ compte: CompteServeur | null }>("moi")
      .then((r) => actuel && changer(r.compte))
      .catch(() => actuel && changer((c) => c ?? null));
    return () => {
      actuel = false;
    };
  }, [chemin]);
  // Et toutes les 15 secondes, ou dès qu’on revient sur l’onglet : la cloche suit sans recharger la page.
  const connecte = Boolean(compte);
  const dernier = compte?.avis[0]?.id ?? 0;
  useEffect(() => {
    if (!SERVEUR || !connecte) return;
    let actuel = true;
    const relire = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await appeler<{ compte: CompteServeur | null }>("moi").catch(() => null);
      if (!actuel || !r) return;
      changer(r.compte);
      const avis = r.compte?.avis[0];
      if (avis?.nouveau && avis.id > dernier) {
        annoncer(avis.titre);
        window.dispatchEvent(new Event(NOUVEAU));
      }
    };
    const t = setInterval(() => void relire(), 15000);
    const retour = () => void relire();
    document.addEventListener("visibilitychange", retour);
    return () => {
      actuel = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", retour);
    };
  }, [connecte, dernier]);
  return <Contexte.Provider value={{ compte, changer }}>{children}</Contexte.Provider>;
}

/** Qui peut ouvrir quoi. Le serveur vérifie aussi de son côté avant de donner la moindre information. */
function destination(chemin: string, c: CompteServeur | null): string | undefined {
  const p = chemin.replace(/\/$/, "") || "/";
  const prive = /^\/(admin|espace-mentor|espace-etudiant|tableau-de-bord|parametres|inscription\/profil|inscription\/mentor\/(dossier|verification))(\/|$)/.test(p);
  // Page des étapes : un mentor en attente la voit sans être connecté.
  if (!c && p === "/inscription/mentor/verification") return;
  if (!c) return prive ? "/connexion" : undefined;
  if (/^\/(connexion|inscription|inscription\/mentor)$/.test(p)) return c.espace;
  if (!prive || p === "/parametres") return;
  if (p === "/inscription/mentor/dossier" && c.role === "mentor" && c.statut === "refuse") return;
  const zone = p.startsWith("/espace-etudiant") ? "/tableau-de-bord" : p.match(/^\/(admin|espace-mentor)/)?.[0] ?? p;
  return zone === c.espace ? undefined : c.espace;
}

/** Garde les pages privées fermées aux autres. Sans serveur (vitrine), tout reste ouvert. */
export function Garde({ children }: { children: ReactNode }) {
  const { compte } = useSession();
  const chemin = usePathname();
  const router = useRouter();
  const vers = SERVEUR && compte !== undefined ? destination(chemin, compte) : undefined;
  useEffect(() => {
    if (vers) router.replace(vers);
  }, [vers, router]);
  const attend = SERVEUR && (vers || (compte === undefined && (destination(chemin, null) || chemin.startsWith("/inscription/mentor/verification"))));
  return attend ? <p role="status" className="contenu py-24 text-center text-[16px]/[24px] text-doux">Un instant…</p> : children;
}
