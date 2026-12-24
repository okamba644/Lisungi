"use client";

import { useState } from "react";
import { appeler, type CompteServeur } from "@/lib/serveur";
import { useSession } from "./Session";

/** Envoie un formulaire de compte. Quand c’est accepté, la personne est dirigée vers la bonne page (voir Garde). */
export function useEnvoi() {
  const { changer } = useSession();
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const envoyer = async (chemin: string, corps: object) => {
    setErreur("");
    setOccupe(true);
    try {
      const r = await appeler<{ compte: CompteServeur | null; vers?: string }>(chemin, corps);
      // Le serveur a déconnecté la personne : on recharge pour repartir sans compte.
      if (r.vers) return window.location.replace(r.vers);
      changer(r.compte);
    } catch (e) {
      setErreur((e as Error).message);
    }
    setOccupe(false);
  };
  return { envoyer, occupe, erreur: erreur ? <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p> : null };
}
