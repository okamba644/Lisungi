"use client";

import { useState } from "react";
import { annoncer } from "./Annonce";
import { Avatar } from "./Espace";
import { Bouton, Etiquette } from "./ui";

/** Validation rapide depuis le résumé du super admin. */
export function MentorsAValider({ mentors }: { mentors: { nom: string; detail: string }[] }) {
  const [valides, setValides] = useState<string[]>([]);
  return (
    <ul className="flex flex-col">
      {mentors.map((m) => (
        <li key={m.nom} className="flex flex-col gap-3 border-t border-ligne py-3 first:border-t-0 first:pt-0 last:pb-0">
          <div className="flex items-center gap-[10px]">
            <Avatar nom={m.nom} taille={40} />
            <div className="flex flex-1 flex-col gap-px">
              <p className="text-[15px]/[20px] font-bold">{m.nom}</p>
              <p className="text-[13px]/[18px] font-medium text-doux">{m.detail}</p>
            </div>
            {valides.includes(m.nom) && <Etiquette>Validé</Etiquette>}
          </div>
          {!valides.includes(m.nom) && (
            <div className="flex gap-2">
              <Bouton href="/admin/dossier" style="contour" className="px-4 py-2">Voir le dossier</Bouton>
              <Bouton onClick={() => { setValides([...valides, m.nom]); annoncer(`${m.nom} est mentor.`); }} className="px-4 py-2">Valider</Bouton>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
