"use client";

import { useState, type FormEvent } from "react";
import { SERVEUR, appeler } from "@/lib/serveur";
import { CHAMP, Champ, Liste } from "./Acces";
import { annoncer } from "./Annonce";
import { useSession } from "./Session";
import { Bouton } from "./ui";

export function FormulaireContact() {
  const { compte } = useSession();
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!SERVEUR) {
      f.reset();
      return annoncer("Exemple : ton message n’est pas envoyé.");
    }
    setErreur("");
    setOccupe(true);
    try {
      await appeler("contact", Object.fromEntries(new FormData(f)));
      setEnvoye(true);
    } catch (e) {
      setErreur((e as Error).message);
    }
    setOccupe(false);
  };
  const cadre = "flex flex-col gap-4 rounded-[24px] bg-white px-5 py-6 lg:w-[600px] lg:rounded-[32px] lg:p-10";
  if (envoye)
    return (
      <div role="status" className={cadre}>
        <h2 className="titre text-[30px]/[34px]">Ton message est parti !</h2>
        <p className="text-[16px]/[25px] text-doux">L’équipe Lisungi l’a reçu et te répond par e-mail.</p>
        <Bouton style="contour" onClick={() => setEnvoye(false)} className="self-start px-5 py-[13px]">Écrire un autre message</Bouton>
      </div>
    );
  return (
    <form key={compte?.email ?? ""} onSubmit={envoyer} className={cadre}>
      <Champ nom="Ton nom" cle="nom" exemple="Naomie" valeur={compte ? `${compte.prenom} ${compte.nom}`.trim() : undefined} requis />
      <Champ nom="Adresse e-mail" cle="email" type="email" exemple="toi@exemple.com" valeur={compte?.email} requis />
      <Liste nom="Sujet" cle="sujet" options={["Une question", "Un problème sur le site", "Devenir mentor", "Un partenariat"]} />
      <label className="flex flex-col gap-[6px]">
        <span className="text-[14px]/[19px] font-semibold">Ton message</span>
        <textarea name="texte" required maxLength={3000} placeholder="Écris ton message ici" className={`${CHAMP.replace("h-[47px]", "h-[150px]")} resize-none py-3`} />
      </label>
      {/* Piège à robots : personne ne voit ce champ. */}
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {erreur && <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p>}
      <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
        Envoyer
      </Bouton>
    </form>
  );
}
