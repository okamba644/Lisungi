import type { Metadata } from "next";
import { Suspense } from "react";
import { DossierMentor } from "@/components/DossierMentor";

export const metadata: Metadata = { title: "Mon dossier de mentor" };

export default function Page() {
  return (
    <div className="contenu py-[22px] lg:pt-[45px] lg:pb-24">
      <div className="mx-auto flex max-w-[860px] flex-col gap-6 lg:gap-8">
        <header className="flex flex-col gap-3">
          <p className="text-[14px]/[19px] font-bold text-brique">Étape 2 sur 2</p>
          <h1 className="titre text-[46px]/[48px] lg:text-[72px]/[74px]">Ton dossier.</h1>
          <p className="text-[17px]/[25px] text-doux lg:text-[20px]/[29px]">Dis-nous qui tu es. L’équipe Lisungi vérifie ton dossier avant d’ouvrir ton espace mentor.</p>
        </header>
        <Suspense>
          <DossierMentor />
        </Suspense>
      </div>
    </div>
  );
}
