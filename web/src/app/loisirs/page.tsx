import type { Metadata } from "next";
import { CatalogueLoisirs } from "@/components/CatalogueLoisirs";
import { Bouton, EnTetePage } from "@/components/ui";
import { listerActivites } from "@/lib/api";

export const metadata: Metadata = { title: "Loisirs & langues" };

export default async function PageLoisirs() {
  return (
    <>
      <section className="bg-rose">
        <div className="contenu flex flex-col gap-[11px] py-[25px] lg:py-9">
          <EnTetePage
            etiquette="APPRENDRE AUTREMENT"
            taille="px-[10px] py-[5px]"
            titre="Loisirs & langues."
            intro="Apprends une langue ou un instrument avec d’autres étudiants au Maroc, à ton rythme et selon ton budget."
            classeTitre="text-[37px]/[39px] lg:text-[52px]/[55px]"
            classeIntro="text-[15px]/[20px] lg:text-[17px]/[23px]"
          />
        </div>
      </section>
      <div className="contenu flex flex-col gap-4 py-[22px] lg:py-[30px]">
        <CatalogueLoisirs activites={await listerActivites()} />
        <section className="flex flex-col gap-2 rounded-[20px] bg-sable p-4">
          <h2 className="text-[18px]/[24px] font-bold">Tu veux partager un savoir-faire ?</h2>
          <p className="text-[14px]/[19px] text-doux">Propose tes séances, indique tes horaires et fixe ton tarif.</p>
          <Bouton href="/proposer" style="carre" className="self-start px-[15px] py-[11px]">
            {"Proposer une activité  →"}
          </Bouton>
        </section>
      </div>
    </>
  );
}
