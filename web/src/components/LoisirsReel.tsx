"use client";

import { useState } from "react";
import { CATEGORIES, FORMATS, prix, type Fiche } from "@/lib/mentors-reels";
import { Avatar } from "./Espace";
import { Icone } from "./Icones";
import { useSession } from "./Session";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette, classesEtiquette } from "./ui";

const FILTRES = { tout: "Tout", langue: "Langues", instrument: "Instruments", loisir: "Autres loisirs" } as const;
const FONDS = { langue: "bg-rose", instrument: "bg-sable", loisir: "bg-saumon" } as const;
type Cle = keyof typeof FONDS;

/** Les offres de langues, d’instruments et de loisirs publiées par les vrais mentors. */
export function LoisirsReel() {
  const { donnees, erreur } = useDonnees<Fiche[]>("mentors");
  const { compte } = useSession();
  const [filtre, setFiltre] = useState<keyof typeof FILTRES>("tout");
  if (!donnees) return <Attente erreur={erreur} />;
  const toutes = donnees.flatMap((f) => f.offres.filter((o) => o.categorie !== "cours").map((o) => ({ ...o, f, cle: o.categorie as Cle })));
  const liste = toutes.filter((o) => filtre === "tout" || o.cle === filtre);
  return (
    <>
      <div className="flex flex-wrap items-center gap-[7px]">
        {(Object.keys(FILTRES) as (keyof typeof FILTRES)[]).map((c) => (
          <button key={c} type="button" aria-pressed={c === filtre} onClick={() => setFiltre(c)} className={classesEtiquette(c === filtre ? "plein" : "contour", "px-[14px] py-[9px]")}>{FILTRES[c]}</button>
        ))}
      </div>
      {liste.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-[18px] border border-ligne bg-white p-5 lg:p-7">
          <h2 className="titre text-[26px]/[31px]">{toutes.length ? "Rien dans cette catégorie." : "Les premières activités arrivent bientôt."}</h2>
          <p className="max-w-[56ch] text-[15px]/[23px] text-doux">Une langue, la guitare, la cuisine, le dessin… Les mentors les proposent depuis leur espace.</p>
          {compte?.role === "mentor" && <Bouton href="/espace-mentor/proposer" className="px-5 py-[13px]">Proposer une activité</Bouton>}
        </div>
      ) : (
        <>
          <h2 aria-live="polite" className="text-[19px]/[26px] font-bold">{`${liste.length} ${liste.length > 1 ? "activités" : "activité"} à découvrir`}</h2>
          <ul className="grid gap-[13px] lg:grid-cols-3">
            {liste.map((o) => (
              <li key={o.id} className="flex flex-col overflow-hidden rounded-[17px] border border-ligne bg-white transition duration-300 hover:border-saumon hover:shadow-[0_16px_32px_-18px_rgb(59_18_53/0.35)] motion-safe:hover:-translate-y-1">
                <div className={`flex items-center gap-3 p-4 ${FONDS[o.cle]}`}>
                  <Avatar photo={o.f.photo ?? undefined} nom={o.f.prenom} taille={56} />
                  <div className="flex min-w-0 flex-col">
                    <span className="text-[13px]/[18px]">Avec</span>
                    <span className="text-[16px]/[21px] font-bold break-words">{`${o.f.prenom} ${o.f.nom}`}</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col items-start gap-[9px] p-4">
                  <Etiquette ton="sable" taille="px-[10px] py-[5px]">{CATEGORIES[o.categorie]}</Etiquette>
                  <h3 className="max-w-full text-[21px]/[27px] font-bold break-words">{o.intitule}</h3>
                  <p className="line-clamp-3 max-w-full text-[14px]/[20px] break-words text-doux">{o.description}</p>
                  <p className="flex items-center gap-[7px] text-[13px]/[18px] font-semibold text-doux"><Icone nom="lieu" />{[FORMATS[o.format], o.ville].filter(Boolean).join(" · ")}</p>
                  <div className="mt-auto flex w-full items-center justify-between gap-2 pt-2">
                    <span className="text-[16px]/[21px] font-bold">{prix(o.tarif)}</span>
                    <Bouton href={`/mentors/profil?m=${o.f.slug}&offre=${o.id}#reserver`} style="carre" className="px-[15px] py-[11px]">Réserver</Bouton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
