"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { appeler } from "@/lib/serveur";
import { Cadre, Champ } from "./Acces";
import { Bouton } from "./ui";

const ALERTE = "rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique";

/** Étape 1 : la personne donne son e-mail et reçoit un lien. */
export function DemanderLien() {
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get("email"));
    setErreur("");
    setOccupe(true);
    try {
      await appeler("mot-de-passe/oublie", { email: v });
      setEmail(v);
    } catch (e) {
      setErreur((e as Error).message);
    }
    setOccupe(false);
  };
  if (email)
    return (
      <Cadre titre="Regarde tes e-mails." intro="Le lien marche une seule fois, pendant une heure.">
        <p role="status" className="text-[16px]/[25px]">{`Si un compte existe avec ${email}, le lien vient de partir. Pense à regarder dans les spams.`}</p>
        <Bouton href="/connexion" style="contour" className="self-start px-5 py-[13px]">Retour à la connexion</Bouton>
      </Cadre>
    );
  return (
    <Cadre titre="Mot de passe oublié ?" intro="Donne ton adresse e-mail. On t’envoie un lien pour en choisir un nouveau.">
      <form onSubmit={envoyer} className="flex flex-col gap-4">
        <Champ nom="Adresse e-mail" cle="email" type="email" exemple="toi@exemple.com" requis />
        {erreur && <p role="alert" className={ALERTE}>{erreur}</p>}
        <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">Recevoir le lien</Bouton>
      </form>
      <Bouton href="/connexion" style="contour" className="self-start px-5 py-[13px]">Retour à la connexion</Bouton>
    </Cadre>
  );
}

const suivre = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};

/** Étape 2 : ouverte depuis l’e-mail. Le code secret est après le # de l’adresse. */
export function NouveauMotDePasse() {
  const jeton = useSyncExternalStore(suivre, () => window.location.hash.slice(1), () => "");
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [fini, setFini] = useState(false);
  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("mdp") !== f.get("encore")) return setErreur("Les deux mots de passe sont différents.");
    setErreur("");
    setOccupe(true);
    try {
      await appeler("mot-de-passe/nouveau", { jeton, mot_de_passe: f.get("mdp") });
      setFini(true);
    } catch (e) {
      setErreur((e as Error).message);
    }
    setOccupe(false);
  };
  if (fini)
    return (
      <Cadre titre="C’est changé." intro="Ton nouveau mot de passe est enregistré. Tes autres appareils sont déconnectés.">
        <Bouton href="/connexion" className="justify-center px-6 py-[15px]">Me connecter</Bouton>
      </Cadre>
    );
  return (
    <Cadre titre="Nouveau mot de passe." intro="Choisis-en un que tu n’utilises nulle part ailleurs.">
      <form onSubmit={envoyer} className="flex flex-col gap-4">
        <Champ nom="Nouveau mot de passe" cle="mdp" type="password" exemple="••••••••" aide="8 caractères minimum" requis min={8} />
        <Champ nom="Confirme le mot de passe" cle="encore" type="password" exemple="••••••••" requis min={8} />
        {erreur && <p role="alert" className={ALERTE}>{erreur}</p>}
        <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">Enregistrer</Bouton>
      </form>
      <Bouton href="/mot-de-passe" style="contour" className="self-start px-5 py-[13px]">Demander un autre lien</Bouton>
    </Cadre>
  );
}
