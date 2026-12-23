"use client";

import { useState } from "react";
import { CHAMP } from "./Acces";
import { CARTE, TITRE_CARTE } from "./Espace";
import { Bouton } from "./ui";

/** Valider ou refuser un dossier. En service, chaque choix envoie un e-mail au futur mentor. */
export function DecisionDossier({ prenom, email }: { prenom: string; email: string }) {
  const [etat, setEtat] = useState<"attente" | "refus" | "valide" | "refuse">("attente");
  if (etat === "valide" || etat === "refuse")
    return (
      <section role="status" className="flex flex-col gap-2 rounded-[16px] bg-rose p-[17px]">
        <h2 className={TITRE_CARTE}>{etat === "valide" ? `${prenom} est mentor` : "Dossier refusé"}</h2>
        <p className="text-[15px]/[22px]">
          {etat === "valide" ? "Son espace mentor est ouvert. " : ""}Un e-mail part à {email}.
        </p>
      </section>
    );
  return (
    <section className={CARTE}>
      <h2 className={TITRE_CARTE}>Ta décision</h2>
      {etat === "refus" ? (
        <>
          <label className="flex flex-col gap-[6px]">
            <span className="text-[14px]/[19px] font-semibold">Pourquoi ce refus ?</span>
            <textarea placeholder={`${prenom} lira ce message dans l’e-mail`} className={`${CHAMP.replace("h-[47px]", "h-[96px]")} resize-none py-3`} />
          </label>
          <Bouton onClick={() => setEtat("refuse")} className="justify-center px-5 py-[13px]">Confirmer le refus</Bouton>
          <Bouton style="contour" onClick={() => setEtat("attente")} className="justify-center px-5 py-[13px]">Annuler</Bouton>
        </>
      ) : (
        <>
          <p className="text-[14px]/[20px] text-doux">{`Si tu valides, ${prenom} reçoit un e-mail d’accréditation et peut se connecter à son espace mentor.`}</p>
          <Bouton onClick={() => setEtat("valide")} className="justify-center px-5 py-[13px]">Valider le dossier</Bouton>
          <Bouton style="contour" onClick={() => setEtat("refus")} className="justify-center px-5 py-[13px]">Refuser</Bouton>
        </>
      )}
    </section>
  );
}
