"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { dateLongue, heureSuivante } from "@/lib/format";
import type { Mentor } from "@/lib/types";
import { annoncer } from "./Annonce";
import { Bouton, EnTetePage, Etiquette, Portrait } from "./ui";

const LARGE = "px-[15px] py-[11px]";

/** Lit la réservation dans l'adresse, sinon affiche le premier créneau du premier mentor. */
export function RecapitulatifDepuisAdresse({ mentors }: { mentors: Mentor[] }) {
  const q = useSearchParams();
  const mentor = mentors.find((m) => m.slug === q.get("mentor")) ?? mentors[0];
  const creneau = mentor.creneaux.find((c) => c.date === q.get("date")) ?? mentor.creneaux[0];
  const heure = creneau.heures.find((h) => h === q.get("heure")) ?? creneau.heures[0];
  return <Recapitulatif mentor={mentor} date={creneau.date} heure={heure} />;
}

export function Recapitulatif({ mentor: m, date, heure }: { mentor: Mentor; date: string; heure: string }) {
  const router = useRouter();
  return (
    <div className="contenu flex flex-col gap-[15px] py-[22px] lg:py-[29px]">
      <Bouton href={`/mentors/${m.slug}`} style="carre" className={`self-start ${LARGE}`}>
        {"←  Retour au profil"}
      </Bouton>
      <EnTetePage
        etiquette="RÉSERVATION · 2 SUR 2"
        taille="px-[10px] py-[5px]"
        titre="Vérifie ta réservation."
        intro="Retrouve le créneau, le tarif et les informations essentielles avant de confirmer."
        classeTitre="text-[37px]/[39px] lg:text-[52px]/[55px]"
        classeIntro="text-[15px]/[20px] lg:text-[17px]/[23px]"
      />
      <div className="flex flex-col gap-[14px] lg:flex-row lg:items-start">
        <section className="flex flex-1 flex-col gap-[11px] rounded-[16px] border border-ligne bg-white p-[17px]">
          <h2 className="text-[21px]/[28px] font-bold">Cours particulier · {m.cours}</h2>
          <div className="flex items-center gap-[10px]">
            <Portrait src={m.photo} nom={m.nom} taille={52} />
            <div className="flex flex-1 flex-col gap-[2px]">
              <p className="text-[16px]/[22px] font-bold">{m.nom}</p>
              <p className="text-[13px]/[18px] font-medium text-doux">{m.etudes}</p>
            </div>
          </div>
          <Etiquette taille="px-[10px] py-[5px]">{dateLongue(date)}</Etiquette>
          <p className="text-[15px]/[20px] font-semibold text-doux">
            {heure}–{heureSuivante(heure)} · Heure du Maroc
          </p>
          <p className="text-[14px]/[19px] text-doux">Séance en ligne · 1 heure</p>
        </section>
        <section id="paiement" className="flex scroll-mt-4 flex-col gap-[11px] rounded-[16px] border border-ligne bg-white p-[17px] lg:w-[420px] lg:shrink-0">
          <h2 className="text-[21px]/[28px] font-bold">Paiement et facture</h2>
          <p className="flex justify-between gap-1 text-[14px]/[19px]">
            <span className="font-medium text-doux">Tarif du mentor · 1 h</span>
            <span className="font-semibold">{m.tarif} DH</span>
          </p>
          <p className="flex items-center justify-between gap-1 rounded-[8px] bg-rose p-[10px] font-bold">
            <span className="text-[16px]/[22px]">Total à payer</span>
            <span className="text-[19px]/[26px]">{m.tarif} DH</span>
          </p>
          {/* À relier au paiement en ligne quand le serveur sera prêt. */}
          <Bouton onClick={() => { annoncer("Séance réservée. Aucun paiement réel."); router.push("/tableau-de-bord"); }} className={`justify-center ${LARGE}`}>
            {"Confirmer et payer  →"}
          </Bouton>
          <p className="text-[13px]/[18px] text-doux">
            Après le paiement, retrouve la facture et les détails de la séance dans ton tableau de bord.
          </p>
        </section>
      </div>
    </div>
  );
}
