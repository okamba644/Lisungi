import type { Metadata } from "next";
import { Discussion } from "@/components/Discussion";
import { Bouton, EnTetePage, Portrait } from "@/components/ui";
import { lireEspaceEtudiant } from "@/lib/api";

export const metadata: Metadata = { title: "Messages" };

export default async function PageMessages() {
  const { conversation: c } = await lireEspaceEtudiant();
  return (
    <div className="contenu flex flex-col gap-[14px] py-[22px] lg:py-[30px]">
      <Bouton href="/tableau-de-bord" style="carre" className="self-start px-[14px] py-[11px]">
        {"←  Retour au tableau de bord"}
      </Bouton>
      <EnTetePage
        etiquette="ESPACE ÉTUDIANT"
        taille="px-[10px] py-[5px]"
        titre="Messages"
        intro="Échange avec ton mentor avant la séance."
        classeTitre="text-[38px]/[40px] lg:text-[50px]/[53px]"
        classeIntro="text-[15px]/[20px]"
      />
      <div className="flex flex-col gap-[13px] lg:flex-row lg:items-start">
        <section className="flex flex-col gap-[9px] rounded-[14px] border border-ligne bg-white p-[13px] lg:w-[290px] lg:shrink-0">
          <h2 className="text-[14px]/[19px] font-bold">Conversations</h2>
          <div aria-current="true" className="flex items-center gap-2 rounded-[10px] bg-rose p-[10px]">
            <Portrait src={c.mentor.photo} nom={c.mentor.nom} taille={44} />
            <div className="flex flex-1 flex-col gap-[3px]">
              <p className="text-[14px]/[19px] font-bold">{c.mentor.nom}</p>
              <p className="text-[12px]/[16px] text-doux">
                {c.matiere} · {c.nonLus} message non lu
              </p>
            </div>
          </div>
        </section>
        <Discussion conversation={c} />
      </div>
    </div>
  );
}
