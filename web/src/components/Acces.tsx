"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Avatar } from "./Espace";
import { Bouton } from "./ui";

const CHAMP = "h-[47px] w-full rounded-[10px] border border-ligne bg-page px-[14px] text-[15px]/[20px] font-medium placeholder:font-normal placeholder:text-doux";

function Champ({ nom, type = "text", exemple, aide }: { nom: string; type?: string; exemple?: string; aide?: string }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-[14px]/[19px] font-semibold">{nom}</span>
      <input type={type} placeholder={exemple} className={CHAMP} />
      {aide && <span className="text-[13px]/[18px] text-doux">{aide}</span>}
    </label>
  );
}

function Liste({ nom, options }: { nom: string; options: string[] }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-[14px]/[19px] font-semibold">{nom}</span>
      <select className={CHAMP}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

/** Cadre commun aux deux formulaires : onglets, titre, et la photo de l’accueil sur ordinateur. */
function Cadre({ page, titre, intro, children }: { page: "connexion" | "inscription"; titre: string; intro: string; children: ReactNode }) {
  const onglet = (p: typeof page, nom: string) => (
    <Link href={`/${p}`} aria-current={p === page ? "page" : undefined} className={`flex-1 rounded-full px-5 py-[10px] text-center whitespace-nowrap text-[14px]/[19px] font-semibold ${p === page ? "bg-white" : "text-doux hover:text-prune"}`}>
      {nom}
    </Link>
  );
  return (
    <div className="contenu py-[22px] lg:py-[45px]">
      <div className="mx-auto flex max-w-[1100px] flex-col overflow-hidden rounded-[24px] bg-white lg:flex-row lg:rounded-[32px]">
        <div className="flex flex-1 flex-col gap-[18px] px-5 py-6 lg:px-11 lg:py-10">
          <div className="flex rounded-full bg-rose p-1 lg:self-start">
            {onglet("connexion", "Se connecter")}
            {onglet("inscription", "Créer un compte")}
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="titre text-[36px]/[38px] lg:text-[48px]/[50px]">{titre}</h1>
            <p className="text-[15px]/[21px] text-doux">{intro}</p>
          </div>
          {children}
        </div>
        <div className="relative hidden lg:block lg:w-[420px] lg:shrink-0">
          <Image src="/images/accueil-etudiants.webp" alt="" fill priority className="object-cover" />
        </div>
      </div>
    </div>
  );
}

export function Connexion({ mentor }: { mentor?: { nom: string; photo: string } }) {
  return (
    <Cadre page="connexion" titre="Content de te revoir." intro="Connecte-toi pour retrouver tes séances et tes messages.">
      {mentor && (
        <p className="flex items-center gap-3 rounded-[14px] bg-sable p-3 text-[15px]/[21px]">
          <Avatar nom={mentor.nom} photo={mentor.photo} />
          <span>
            Connecte-toi pour écrire à <strong>{mentor.nom}</strong>.
          </span>
        </p>
      )}
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
        <Champ nom="Adresse e-mail" type="email" exemple="toi@exemple.com" />
        <Champ nom="Mot de passe" type="password" exemple="••••••••" />
        <Link href="/connexion" className="self-start text-[14px]/[19px] font-semibold text-brique underline underline-offset-2">
          Mot de passe oublié ?
        </Link>
        <Bouton type="submit" className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
          Se connecter
        </Bouton>
      </form>
    </Cadre>
  );
}

const ROLES = [
  { id: "etudiant", nom: "Étudiant", texte: "Je cherche un mentor" },
  { id: "mentor", nom: "Mentor", texte: "Je veux aider d’autres étudiants" },
] as const;

export function Inscription({ roleInitial = "etudiant" }: { roleInitial?: "etudiant" | "mentor" }) {
  const [role, setRole] = useState<"etudiant" | "mentor">(roleInitial);
  return (
    <Cadre page="inscription" titre="Embarque avec nous." intro="Crée ton compte en une minute.">
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="pb-[6px] text-[14px]/[19px] font-semibold">Je suis</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => (
              <label key={r.id} className={`flex cursor-pointer flex-col gap-[2px] rounded-[14px] border p-[14px] has-focus-visible:outline-2 has-focus-visible:outline-corail ${role === r.id ? "border-corail bg-rose" : "border-ligne bg-white"}`}>
                <input type="radio" name="role" className="sr-only" checked={role === r.id} onChange={() => setRole(r.id)} />
                <span className="text-[17px]/[23px] font-bold">{r.nom}</span>
                <span className="text-[13px]/[18px] text-doux">{r.texte}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Prénom" exemple="Naomie" />
          <Champ nom="Nom" exemple="Ton nom" />
          <Liste nom="Pays d’origine" options={["Congo-Brazzaville", "Gabon", "RDC", "Sénégal", "Autre pays"]} />
          <Liste nom="Ville au Maroc" options={["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"]} />
        </div>
        <Champ nom="Adresse e-mail" type="email" exemple="toi@exemple.com" />
        <Champ nom="Mot de passe" type="password" exemple="••••••••" aide="8 caractères minimum" />
        {role === "mentor" && (
          <p className="rounded-[14px] bg-sable p-3 text-[14px]/[20px]">Ton profil sera vérifié par l’équipe Lisungi avant d’apparaître dans l’annuaire.</p>
        )}
        <Bouton type="submit" className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
          Créer mon compte
        </Bouton>
      </form>
    </Cadre>
  );
}
