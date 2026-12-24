"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Compte } from "@/lib/demo-espaces";
import { SERVEUR, appeler } from "@/lib/serveur";
import { useFermeture } from "@/lib/fermeture";
import { Avatar } from "./Espace";
import { annoncer } from "./Annonce";
import { Icone } from "./Icones";
import { useSession } from "./Session";
import { useLangue } from "./Traduction";

const LIGNE = "flex w-full items-center gap-3 rounded-[10px] px-3 py-[11px] text-left text-[15px]/[20px] font-semibold hover:bg-page";

/** Photo ronde de la personne connectée, avec son menu. */
export function MenuCompte({ compte: c }: { compte: Compte }) {
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { changer } = useSession();
  const langue = useLangue();
  const fermer = () => setOuvert(false);

  useFermeture(zone, ouvert, fermer);

  return (
    <div ref={zone} className="relative">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-label={`Compte de ${c.prenom}`}
        onClick={() => setOuvert(!ouvert)}
        className={`flex items-center gap-[6px] rounded-full border bg-white py-[2px] pr-[10px] pl-[2px] transition-colors hover:border-corail ${ouvert ? "border-corail" : "border-ligne"}`}
      >
        <Avatar nom={c.prenom} photo={c.photo} taille={35} />
        <Icone nom="bas" className={`text-corail transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      {ouvert && (
        <div className="ouvrir absolute top-[calc(100%+10px)] right-0 z-20 flex w-[292px] flex-col rounded-[18px] border border-ligne bg-white p-2 shadow-[0_18px_40px_-12px_rgb(59_18_53/0.28)]">
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar nom={c.prenom} photo={c.photo} taille={48} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[16px]/[22px] font-bold">
                {c.prenom} {c.nom}
              </span>
              <span className="truncate text-[13px]/[18px] font-medium text-doux">{c.role}</span>
            </div>
          </div>
          <hr className="mx-3 mb-1 border-ligne" />
          <Link href={c.espace} onClick={fermer} className={LIGNE}>
            <Icone nom="espace" className="text-corail" />
            Mon espace
          </Link>
          <Link href="/parametres" onClick={fermer} className={LIGNE}>
            <Icone nom="reglages" className="text-corail" />
            Paramètres
          </Link>
          <Link href="/parametres#langue" onClick={fermer} className={LIGNE}>
            <Icone nom="langue" className="text-corail" />
            Langue
            <span className="ml-auto text-[14px]/[20px] font-medium text-doux">{langue === "en" ? "English" : "Français\u200b"}</span>
          </Link>
          <Link href="/confidentialite" onClick={fermer} className={LIGNE}>
            <Icone nom="bouclier" className="text-corail" />
            Confidentialité
          </Link>
          <hr className="mx-3 my-1 border-ligne" />
          <Link
            href="/"
            onClick={async (e) => {
              if (!SERVEUR) return fermer();
              e.preventDefault();
              try {
                await appeler("deconnexion", {});
                router.push("/");
                changer(null);
              } catch (erreur) {
                annoncer((erreur as Error).message);
              }
            }}
            className={LIGNE}
          >
            <Icone nom="sortie" className="text-corail" />
            Se déconnecter
          </Link>
        </div>
      )}
    </div>
  );
}
