import type { Metadata } from "next";
import { Suspense } from "react";
import { OffreReel } from "@/components/OffreReel";
import { SERVEUR } from "@/lib/serveur";
import { CadreEspace, MENU_MENTOR } from "@/components/Espace";
import { FormulaireOffre } from "@/components/FormulaireOffre";

export const metadata: Metadata = { title: "Créer une offre" };

export default function Page() {
  if (SERVEUR) return <Suspense><OffreReel /></Suspense>;
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_MENTOR} actif="Mes offres">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Crée ton offre.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Un cours, une langue ou un loisir : les étudiants pourront s’y inscrire.</p>
      </header>
      <FormulaireOffre />
    </CadreEspace>
  );
}
