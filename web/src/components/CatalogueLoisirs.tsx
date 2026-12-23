"use client";

import Image from "@/components/Image";
import { useState } from "react";
import type { Activite } from "@/lib/types";
import { Bouton, Etiquette, classesEtiquette } from "./ui";

const CATEGORIES = ["Tout", "Langues", "Instruments"] as const;

export function CatalogueLoisirs({ activites }: { activites: Activite[] }) {
  const [categorie, setCategorie] = useState<(typeof CATEGORIES)[number]>("Tout");
  const liste = activites.filter((a) => categorie === "Tout" || a.categorie === categorie);
  return (
    <>
      <div className="flex items-center gap-[7px]">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={c === categorie} onClick={() => setCategorie(c)} className={classesEtiquette(c === categorie ? "plein" : "contour", "px-[10px] py-[5px]")}>
            {c}
          </button>
        ))}
      </div>
      <h2 aria-live="polite" className="text-[19px]/[26px] font-bold">
        {liste.length} {liste.length > 1 ? "activités" : "activité"} à découvrir
      </h2>
      <div className="grid gap-[13px] lg:grid-cols-3">
        {liste.map((a) => (
          <article key={a.slug} className="group flex flex-col overflow-hidden rounded-[17px] border border-ligne bg-white transition duration-300 hover:border-saumon hover:shadow-[0_16px_32px_-18px_rgb(59_18_53/0.35)] motion-safe:hover:-translate-y-1 lg:min-h-[394px]">
            <div className="relative h-[165px] shrink-0 lg:h-[190px]">
              <Image src={a.photo} alt="" fill className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-[9px] p-4 lg:gap-1">
              <Etiquette ton="sable" taille="px-[10px] py-[5px]">{a.categorie.toUpperCase()}</Etiquette>
              <h3 className="text-[21px]/[28px] font-bold">{a.nom}</h3>
              <p className="text-[14px]/[19px] text-doux">{a.resume}</p>
              <p className="text-[13px]/[18px] font-semibold text-doux">
                {a.niveau} · {a.lieu}
              </p>
              <div className="flex items-center justify-between gap-[5px]">
                <span className="text-[15px]/[20px] font-bold">{a.tarif} DH / h</span>
                <Bouton href={`/loisirs/${a.slug}`} style="carre" className="px-[15px] py-[11px]">
                  {"Voir l’activité  →"}
                </Bouton>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
