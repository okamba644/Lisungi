"use client";

import { useState } from "react";
import { dateCourte } from "@/lib/format";
import type { Mentor } from "@/lib/types";
import { Icone } from "./Icones";
import { Bouton, Etiquette, classesEtiquette } from "./ui";

export function ReserverSeance({ mentor: m }: { mentor: Mentor }) {
  const [jour, setJour] = useState(0);
  const heures = m.creneaux[jour].heures;
  const [heure, setHeure] = useState(heures[0]);
  const suite = `/reservation?${new URLSearchParams({ mentor: m.slug, date: m.creneaux[jour].date, heure })}`;

  return (
    <section id="reserver" aria-label="Réserver une séance" className="scroll-mt-4 flex flex-col gap-[14px] rounded-[18px] border border-ligne bg-white p-[18px] lg:w-[420px] lg:shrink lg:p-6">
      <Etiquette ton="sable">COURS PARTICULIER</Etiquette>
      <h2 className="titre text-[25px]/[34px] lg:text-[29px]/[39px]">Réserver une séance</h2>
      <p className="titre text-[23px]/[31px]">{m.tarif} DH / heure</p>
      <p className="text-[13px]/[18px] text-doux">En ligne · 1 heure · Heure du Maroc</p>
      <h3 className="text-[15px]/[20px] font-bold">1. Choisis une date</h3>
      <div className="flex flex-wrap gap-[7px]">
        {m.creneaux.map((c, i) => (
          <button
            key={c.date}
            type="button"
            aria-pressed={i === jour}
            onClick={() => {
              setJour(i);
              if (!c.heures.includes(heure)) setHeure(c.heures[0]);
            }}
            className={classesEtiquette(i === jour ? "plein" : "rose")}
          >
            {dateCourte(c.date)}
          </button>
        ))}
      </div>
      <h3 className="text-[15px]/[20px] font-bold">2. Choisis un horaire</h3>
      <div className="flex flex-wrap gap-[7px]">
        {heures.map((h) => (
          <button key={h} type="button" aria-pressed={h === heure} onClick={() => setHeure(h)} className={classesEtiquette(h === heure ? "plein" : "rose")}>
            {h}
          </button>
        ))}
      </div>
      <p className="flex justify-between gap-[5px] rounded-[8px] bg-page px-[11px] py-[10px]">
        <span className="text-[14px]/[19px] font-medium">Total · 1 h</span>
        <span className="text-[15px]/[20px] font-bold">{m.tarif} DH</span>
      </p>
      <Bouton href={suite} className="justify-center px-4 py-[11px]">
        Continuer vers le récapitulatif
        <Icone nom="fleche" />
      </Bouton>
      <p className="text-[12px]/[16px] text-doux">Vérifie le créneau et le montant avant de confirmer.</p>
    </section>
  );
}
