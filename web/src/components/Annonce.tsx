"use client";

import { useEffect, useState } from "react";
import { Icone } from "./Icones";

const EVENEMENT = "lisungi:annonce";

/** Affiche un court message en bas de l’écran, depuis n’importe quel composant. */
export const annoncer = (texte: string) => window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: texte }));

/* À passer à false quand le serveur enregistre vraiment. */
const DEMONSTRATION = true;

export function Annonces() {
  const [annonce, setAnnonce] = useState<{ texte: string; n: number }>();
  useEffect(() => {
    let fin: ReturnType<typeof setTimeout>;
    const montrer = (e: Event) => {
      clearTimeout(fin);
      setAnnonce((a) => ({ texte: (e as CustomEvent<string>).detail, n: (a?.n ?? 0) + 1 }));
      fin = setTimeout(() => setAnnonce(undefined), 5000);
    };
    window.addEventListener(EVENEMENT, montrer);
    return () => {
      clearTimeout(fin);
      window.removeEventListener(EVENEMENT, montrer);
    };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
      {annonce && (
        <p key={annonce.n} className="entree pointer-events-auto flex max-w-[460px] items-center gap-3 rounded-[16px] bg-prune py-3 pr-5 pl-3 text-white shadow-[0_18px_40px_-12px_rgb(59_18_53/0.5)]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-corail">
            <Icone nom="valide" />
          </span>
          <span className="flex flex-col">
            <span className="text-[15px]/[20px] font-semibold">{annonce.texte}</span>
            {DEMONSTRATION && <span className="text-[12px]/[17px] text-white/75">Démonstration : rien n’est encore enregistré.</span>}
          </span>
        </p>
      )}
    </div>
  );
}
