"use client";

import { CHAMP, Champ, Liste } from "./Acces";
import { annoncer } from "./Annonce";
import { Bouton } from "./ui";

export function FormulaireContact() {
  return (
    <form onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); annoncer("Ton message est prêt à partir."); }} className="flex flex-col gap-4 rounded-[24px] bg-white px-5 py-6 lg:w-[600px] lg:rounded-[32px] lg:p-10">
      <Champ nom="Ton nom" exemple="Naomie" requis />
      <Champ nom="Adresse e-mail" type="email" exemple="toi@exemple.com" requis />
      <Liste nom="Sujet" options={["Une question", "Un problème sur le site", "Devenir mentor", "Un partenariat"]} />
      <label className="flex flex-col gap-[6px]">
        <span className="text-[14px]/[19px] font-semibold">Ton message</span>
        <textarea required placeholder="Écris ton message ici" className={`${CHAMP.replace("h-[47px]", "h-[150px]")} resize-none py-3`} />
      </label>
      <Bouton type="submit" className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
        Envoyer
      </Bouton>
    </form>
  );
}
