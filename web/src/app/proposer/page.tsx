import type { Metadata } from "next";
import { ActionAVenir } from "@/components/ActionAVenir";
import { Bouton, EnTetePage } from "@/components/ui";

export const metadata: Metadata = { title: "Propose tes séances" };

const CHAMP = "block w-full rounded-[8px] bg-page p-[10px] text-[14px]/[19px] font-medium";

function Champ({ nom, cle, valeur, long }: { nom: string; cle: string; valeur: string; long?: boolean }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px]/[18px] font-semibold">{nom}</span>
      {long ? (
        <textarea name={cle} defaultValue={valeur} rows={2} className={`${CHAMP} field-sizing-content resize-none`} />
      ) : (
        <input name={cle} defaultValue={valeur} className={`${CHAMP} h-[39px]`} />
      )}
    </label>
  );
}

const BLOC = "flex min-w-0 flex-1 flex-col gap-[10px] rounded-[16px] border border-ligne bg-white p-[17px]";

export default function PageProposer() {
  return (
    <form className="contenu flex flex-col gap-[15px] py-[22px] lg:py-[29px]">
      <Bouton href="/tableau-de-bord" style="carre" className="self-start p-[11px]">
        {"←  Retour à mon espace"}
      </Bouton>
      <EnTetePage
        etiquette="ESPACE PRESTATAIRE"
        taille="p-[7px]"
        titre="Propose tes séances."
        intro="Présente ce que tu enseignes, choisis tes disponibilités et fixe ton tarif horaire."
        classeTitre="text-[36px]/[37px] lg:text-[53px]/[55px]"
        classeIntro="text-[16px]/[22px]"
      />
      <div className="flex flex-col gap-[13px] lg:flex-row lg:items-start">
        <section className={BLOC}>
          <h2 className="text-[21px]/[29px] font-bold">1. Présente ton offre</h2>
          <Champ nom="Titre de l’offre" cle="titre" valeur="Anglais conversationnel" />
          <Champ nom="Catégorie" cle="categorie" valeur="Loisirs et langues · Anglais" />
          <Champ nom="Format" cle="format" valeur="En ligne" />
          <Champ
            nom="Description"
            cle="description"
            valeur="Des séances de conversation pour prendre confiance à l’oral dans des situations du quotidien."
            long
          />
        </section>
        <section className={BLOC}>
          <h2 className="text-[21px]/[29px] font-bold">2. Fixe ton tarif et tes horaires</h2>
          <Champ nom="Tarif horaire" cle="tarif" valeur="70 DH / heure" />
          <Champ nom="Durée proposée" cle="duree" valeur="60 minutes" />
          <Champ nom="Créneaux disponibles" cle="creneaux" valeur="Mercredi et samedi · 17:00–19:00" />
          <p className="text-[13px]/[18px] text-doux">Les étudiants verront ton tarif avant la réservation.</p>
        </section>
      </div>
      <ActionAVenir className="self-start p-[11px]" message="La publication des offres arrive bientôt.">
        {"Publier mon offre  →"}
      </ActionAVenir>
    </form>
  );
}
