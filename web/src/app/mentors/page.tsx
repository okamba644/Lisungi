import type { Metadata } from "next";
import { Suspense } from "react";
import { AnnuaireDepuisAdresse } from "@/components/AnnuaireDepuisAdresse";
import { Annuaire } from "@/components/Annuaire";
import { EnTetePage } from "@/components/ui";
import { AnnuaireReel } from "@/components/MentorReel";
import { listerMentors } from "@/lib/api";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Trouve ton mentor" };

export default async function PageMentors() {
  const mentors = SERVEUR ? [] : await listerMentors();
  return (
    <>
      <section className="bg-rose">
        <div className="contenu flex flex-col gap-[13px] py-[29px] lg:py-[38px]">
          <EnTetePage
            etiquette="ANNUAIRE · MAROC"
            taille="px-[10px] py-[6px]"
            titre="Trouve ton mentor."
            intro="Compare des étudiants expérimentés et des diplômés pour trouver l’aide dont tu as besoin."
            classeTitre="text-[36px]/[37px] lg:text-[52px]/[54px]"
            classeIntro="text-[15px]/[20px] lg:text-[17px]/[23px]"
          />
        </div>
      </section>
      {SERVEUR ? (
        <Suspense>
          <AnnuaireReel />
        </Suspense>
      ) : (
        <Suspense fallback={<Annuaire mentors={mentors} />}>
          <AnnuaireDepuisAdresse mentors={mentors} />
        </Suspense>
      )}
    </>
  );
}
