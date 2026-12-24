"use client";

import { useEffect, useSyncExternalStore } from "react";
import { SERVEUR, appeler } from "@/lib/serveur";
import { useSession } from "./Session";

export type Langue = "fr" | "en";
const CLE = "lisungi-langue";
export const LANGUES_SITE = [{ code: "fr", nom: "Français" }, { code: "en", nom: "English" }] as const;

const lue = (): Langue | null => {
  try {
    const l = localStorage.getItem(CLE);
    return l === "fr" || l === "en" ? l : null;
  } catch {
    return null;
  }
};
export const useLangue = () => useSyncExternalStore(() => () => {}, () => lue() ?? "fr", () => "fr" as Langue);

/** Garde la langue sur cet appareil et dans le compte, puis recharge la page. */
export async function choisirLangue(langue: Langue, connecte: boolean) {
  try {
    localStorage.setItem(CLE, langue);
  } catch {
    return;
  }
  if (connecte) await appeler("parametres/langue", { langue }).catch(() => {});
  window.location.reload();
}

const DATES: Record<string, string> = {
  lundi: "Monday", mardi: "Tuesday", mercredi: "Wednesday", jeudi: "Thursday", vendredi: "Friday", samedi: "Saturday", dimanche: "Sunday",
  lun: "Mon", mar: "Tue", mer: "Wed", jeu: "Thu", ven: "Fri", sam: "Sat", dim: "Sun",
  janvier: "January", février: "February", mars: "March", avril: "April", mai: "May", juin: "June", juillet: "July", août: "August", septembre: "September", octobre: "October", novembre: "November", décembre: "December",
  janv: "Jan", févr: "Feb", avr: "Apr", juil: "Jul", sept: "Sep", oct: "Oct", nov: "Nov", déc: "Dec",
};
const DATE = /(?:(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|lun|mar|mer|jeu|ven|sam|dim)\.? )?(\d{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|janv|févr|avr|juil|sept|oct|nov|déc)(?![a-zé])\.?( \d{4})?( à (?=\d))?/gi;

/** Traduit les textes affichés à l’écran quand l’anglais est choisi. Ce que les gens écrivent n’est pas touché. */
export function Traduction() {
  const langue = useLangue();
  const { compte } = useSession();
  // Nouvel appareil : on reprend la langue du compte.
  useEffect(() => {
    if (SERVEUR && compte?.langue === "en" && lue() === null) void choisirLangue("en", false);
  }, [compte]);

  useEffect(() => {
    const racine = document.documentElement;
    if (langue !== "en") return;
    let fini = false;
    let guet: MutationObserver | undefined;
    void import("@/lib/anglais").then(({ TEXTES, MODELES }) => {
      if (fini) return;
      const un = (s: string): string => {
        if (Object.hasOwn(TEXTES, s)) return TEXTES[s];
        for (const [regle, en] of MODELES) if (regle.test(s)) return dates(s.replace(regle, en)).trim();
        return dates(s);
      };
      const dates = (s: string) => s.replace(DATE, (_, j, n, m, a, h) => `${j ? `${DATES[j.toLowerCase()]} ` : ""}${n} ${DATES[m.toLowerCase()]}${a ?? ""}${h ? " at " : ""}`);
      const traduire = (texte: string) => {
        const net = texte.trim();
        if (!net) return texte;
        let en = un(net);
        if (en === net && net.includes(" · ")) en = net.split(" · ").map(un).join(" · ");
        return en === net ? texte : texte.replace(net, () => en);
      };
      const noeud = (n: Node) => {
        if (n.nodeType === Node.TEXT_NODE) {
          if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement?.tagName ?? "") || n.parentElement?.closest("[translate=no]")) return;
          const en = traduire(n.nodeValue ?? "");
          if (en !== n.nodeValue) n.nodeValue = en;
        } else if (n instanceof Element) {
          for (const a of ["placeholder", "aria-label", "alt", "title"]) {
            const v = n.getAttribute(a);
            if (v && traduire(v) !== v) n.setAttribute(a, traduire(v));
          }
          n.childNodes.forEach(noeud);
        }
      };
      const titre = () => {
        const en = document.title.split(" · ").map(un).join(" · ");
        if (en !== document.title) document.title = en;
      };
      racine.lang = "en";
      noeud(document.body);
      titre();
      guet = new MutationObserver((faits) => {
        for (const f of faits) {
          if (f.type === "childList") f.addedNodes.forEach(noeud);
          else noeud(f.target);
        }
        titre();
      });
      guet.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "alt", "title"] });
      guet.observe(document.head, { subtree: true, childList: true, characterData: true });
      racine.classList.remove("attend-langue");
    });
    return () => {
      fini = true;
      guet?.disconnect();
    };
  }, [langue]);
  return null;
}

/** Petit choix de langue, visible même sans compte. */
export function ChoixLangue() {
  const langue = useLangue();
  const { compte } = useSession();
  const autre = langue === "en" ? LANGUES_SITE[0] : LANGUES_SITE[1];
  return (
    <button type="button" lang={autre.code} onClick={() => void choisirLangue(autre.code, SERVEUR && Boolean(compte))} className="cursor-pointer font-semibold hover:underline">
      {`${autre.nom}\u200b`}
    </button>
  );
}
