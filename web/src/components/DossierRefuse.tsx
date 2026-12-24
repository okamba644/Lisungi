"use client";

import type { ReactNode } from "react";
import { SERVEUR } from "@/lib/serveur";
import { useSession } from "./Session";
import { Bouton } from "./ui";

/** Remplace le suivi quand le super admin a refusé le dossier : on montre pourquoi et on laisse corriger. */
export function DossierRefuse({ children }: { children: ReactNode }) {
  const { compte } = useSession();
  if (!SERVEUR || compte?.statut !== "refuse") return children;
  return (
    <div className="contenu py-[22px] lg:pt-[45px] lg:pb-24">
      <div className="mx-auto flex max-w-[860px] flex-col items-start gap-6">
        <h1 className="titre text-[42px]/[44px] lg:text-[72px]/[74px]">Ton dossier est à corriger.</h1>
        <div className="flex w-full flex-col gap-1 rounded-[18px] bg-sable p-[18px] lg:p-7">
          <h2 className="text-[16px]/[22px] font-bold">Message de l’équipe Lisungi</h2>
          <p className="text-[16px]/[25px] break-words whitespace-pre-line">{compte.motif}</p>
        </div>
        <Bouton href="/inscription/mentor/dossier" className="px-6 py-[15px]">Refaire mon dossier</Bouton>
      </div>
    </div>
  );
}
