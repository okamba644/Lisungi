"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ANNEES, AccepterPolitique, CHAMP, Champ, Liste, PAYS } from "./Acces";
import { BLOC, JOURS, LANGUES, Plusieurs, TITRE } from "./FormulaireOffre";
import { Icone } from "./Icones";
import { Bouton } from "./ui";

/** Étape 2 de l’inscription d’un mentor. Le super admin reçoit ce dossier et le valide. */
export function DossierMentor() {
  const router = useRouter();
  const google = useSearchParams().get("via") === "google";
  const [fichiers, setFichiers] = useState<string[]>([]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); router.push("/inscription/mentor/verification"); }} className="flex flex-col gap-[14px]">
      <section className={BLOC}>
        <h2 className={TITRE}>Toi</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Prénom" exemple="Ton prénom" valeur={google ? "Merveille" : undefined} requis />
          <Champ nom="Nom" exemple="Ton nom" valeur={google ? "Mbadinga" : undefined} requis />
          <Liste nom="Nationalité" options={PAYS} />
          <Liste nom="Au Maroc depuis" options={ANNEES} />
        </div>
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>Ton parcours</h2>
        <Champ nom="Formation" exemple="Master 2 en comptabilité, Fès" requis />
        <label className="flex flex-col gap-[6px]">
          <span className="text-[14px]/[19px] font-semibold">Description</span>
          <textarea placeholder="Présente-toi et dis ce que tu peux apporter aux étudiants" className={`${CHAMP.replace("h-[47px]", "h-[120px]")} resize-none py-3`} />
        </label>
        <div className="flex flex-col gap-[6px]">
          <span className="text-[14px]/[19px] font-semibold">Diplômes scannés (facultatif)</span>
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-[14px] border border-dashed border-case bg-page px-4 py-6 text-center hover:bg-rose has-focus-visible:outline-2 has-focus-visible:outline-corail">
            <Icone nom="document" className="text-corail" />
            <span className="text-[15px]/[20px] font-semibold">Ajouter mes diplômes</span>
            <span className="text-[13px]/[18px] text-doux">{fichiers.length ? fichiers.join(", ") : "PDF ou photo, 5 Mo maximum par fichier"}</span>
            <input type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => setFichiers([...(e.target.files ?? [])].map((f) => f.name))} />
          </label>
          <span className="text-[13px]/[18px] text-doux">Seule l’équipe Lisungi peut les voir.</span>
        </div>
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>Langues et horaires</h2>
        <Plusieurs nom="Langues parlées" options={LANGUES} depart={["Français"]} />
        <Plusieurs nom="Jours disponibles" options={JOURS} depart={["Mer.", "Sam."]} />
        <div className="grid grid-cols-2 gap-4">
          <Champ nom="De" type="time" valeur="17:00" />
          <Champ nom="À" type="time" valeur="20:00" />
        </div>
      </section>

      <AccepterPolitique />

      <Bouton type="submit" className="justify-center px-8 py-[17px] text-[16px]/[19px]! lg:self-start">Envoyer mon dossier</Bouton>
    </form>
  );
}
