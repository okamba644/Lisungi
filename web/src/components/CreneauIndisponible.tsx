"use client";

import { useRef } from "react";
import { Icone } from "./Icones";
import { Bouton } from "./ui";

/** Les loisirs ne se réservent pas encore : on le dit clairement dans une fenêtre. */
export function CreneauIndisponible({ className }: { className?: string }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const fermer = () => fenetre.current?.close();
  return (
    <>
      <Bouton onClick={() => fenetre.current?.showModal()} className={className}>{"Choisir ce créneau  →"}</Bouton>
      <dialog
        ref={fenetre}
        aria-labelledby="titre-indisponible"
        onClick={(e) => e.target === e.currentTarget && fermer()}
        className="m-auto w-[min(440px,calc(100vw-32px))] rounded-[24px] bg-white p-0 text-prune shadow-[0_24px_60px_-12px_rgb(59_18_53/0.5)] backdrop:bg-prune/60"
      >
        <div className="flex flex-col items-start gap-4 p-6 lg:p-8">
          <span className="flex size-12 items-center justify-center rounded-full bg-sable text-brique"><Icone nom="horloge" className="size-6" /></span>
          <h2 id="titre-indisponible" className="titre text-[28px]/[32px]">Momentanément indisponible</h2>
          <p className="text-[16px]/[25px] text-doux">Cette activité ne peut pas encore être réservée. Reviens bientôt, ou trouve un mentor dès maintenant.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Bouton href="/mentors" className="px-5 py-[13px]">Trouver un mentor</Bouton>
            <Bouton style="contour" onClick={fermer} className="px-5 py-[13px]">Fermer</Bouton>
          </div>
        </div>
      </dialog>
    </>
  );
}
