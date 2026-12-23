"use client";

import Link from "next/link";
import Image from "@/components/Image";
import { useState } from "react";
import type { Compte } from "@/lib/demo-espaces";
import { Champ, Liste } from "./Acces";
import { annoncer } from "./Annonce";
import { Avatar, TITRE_CARTE } from "./Espace";
import { Icone } from "./Icones";
import { Bouton } from "./ui";

const CARTE = "flex scroll-mt-4 flex-col gap-4 rounded-[18px] border border-ligne bg-white p-[18px] lg:p-6";
const LANGUES = [
  { code: "fr", nom: "Français", sens: "ltr" },
  { code: "en", nom: "English", sens: "ltr" },
  { code: "ar", nom: "العربية", sens: "rtl" },
];
const AVIS = [
  { nom: "Nouveaux messages", texte: "Quand quelqu’un t’écrit" },
  { nom: "Demandes et séances", texte: "Nouvelle demande, confirmation, rappel" },
];

function Interrupteur({ nom, texte }: { nom: string; texte: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="flex flex-col gap-px">
        <span className="text-[15px]/[20px] font-semibold">{nom}</span>
        <span className="text-[13px]/[18px] text-doux">{texte}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        defaultChecked
        className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-case transition-colors before:absolute before:top-[3px] before:left-[3px] before:size-[22px] before:rounded-full before:bg-white before:transition-transform checked:bg-corail checked:before:translate-x-5"
      />
    </label>
  );
}

export function Reglages({ compte: c }: { compte: Compte }) {
  const [langue, setLangue] = useState("fr");
  const [photo, setPhoto] = useState(c.photo);
  const [suppression, setSuppression] = useState(false);
  return (
    <>
      <form id="profil" onSubmit={(e) => { e.preventDefault(); annoncer("Profil mis à jour."); }} className={CARTE}>
        <h2 className={TITRE_CARTE}>Mon profil</h2>
        <div className="flex items-center gap-4">
          {photo?.startsWith("blob:") ? (
            <Image src={photo} alt="Ta nouvelle photo" width={84} height={84} unoptimized className="size-[84px] rounded-full object-cover" />
          ) : (
            <Avatar nom={c.prenom} photo={photo} taille={84} />
          )}
          <div className="flex flex-col items-start gap-2">
            <label className="flex cursor-pointer items-center gap-[9px] rounded-full border border-ligne bg-white px-4 py-[10px] text-[14px]/[19px] font-semibold hover:bg-rose has-focus-visible:outline-2 has-focus-visible:outline-corail">
              <Icone nom="photo" />
              Changer la photo
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }} />
            </label>
            <button type="button" onClick={() => setPhoto(undefined)} className="px-1 text-[14px]/[19px] font-semibold text-brique underline underline-offset-2">
              Retirer
            </button>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Prénom" valeur={c.prenom} />
          <Champ nom="Nom" valeur={c.nom} />
          <Champ nom="Adresse e-mail" type="email" valeur={c.email} />
          <Liste nom="Ville au Maroc" options={["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"]} />
        </div>
        <Bouton type="submit" className="justify-center px-6 py-[13px] lg:self-start">Enregistrer</Bouton>
      </form>

      <section id="langue" className={CARTE}>
        <h2 className={TITRE_CARTE}>Langue de l’application</h2>
        <div role="radiogroup" aria-label="Langue" className="grid grid-cols-3 gap-2 lg:gap-3">
          {LANGUES.map((l) => {
            const choisie = l.code === langue;
            return (
              <label key={l.code} lang={l.code} dir={l.sens} className={`flex cursor-pointer items-center justify-center rounded-[14px] border px-2 py-4 text-[16px]/[22px] has-focus-visible:outline-2 has-focus-visible:outline-corail lg:text-[17px]/[23px] ${choisie ? "border-corail bg-rose font-bold" : "border-ligne font-semibold hover:bg-page"}`}>
                <input type="radio" name="langue" className="sr-only" checked={choisie} onChange={() => setLangue(l.code)} />
                {l.nom}
              </label>
            );
          })}
        </div>
      </section>

      <section id="notifications" className={CARTE}>
        <h2 className={TITRE_CARTE}>Notifications</h2>
        {AVIS.map((a) => (
          <Interrupteur key={a.nom} {...a} />
        ))}
      </section>

      <form id="securite" onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); annoncer("Mot de passe changé."); }} className={CARTE}>
        <h2 className={TITRE_CARTE}>Mot de passe</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Mot de passe actuel" type="password" exemple="••••••••" requis />
          <Champ nom="Nouveau mot de passe" type="password" exemple="••••••••" aide="8 caractères minimum" requis min={8} />
        </div>
        <Bouton type="submit" style="contour" className="justify-center px-6 py-[13px] lg:self-start">Changer le mot de passe</Bouton>
      </form>

      <section id="confidentialite" className={CARTE}>
        <h2 className={TITRE_CARTE}>Confidentialité</h2>
        <ul className="-my-2 flex flex-col">
          {[
            { href: "/confidentialite", nom: "Politique de confidentialité", icone: "bouclier" as const },
            { href: "/confidentialite#conditions", nom: "Conditions d’utilisation", icone: "document" as const },
          ].map((l) => (
            <li key={l.nom} className="border-b border-ligne">
              <Link href={l.href} className="flex items-center gap-3 py-[14px] text-[15px]/[20px] font-semibold hover:text-brique">
                <Icone nom={l.icone} className="text-corail" />
                {l.nom}
                <Icone nom="fleche" className="ml-auto" />
              </Link>
            </li>
          ))}
          <li className="flex flex-col gap-3 pt-4 pb-2 lg:flex-row lg:items-center lg:justify-between">
            <span className="flex flex-col gap-px">
              <span className="text-[15px]/[20px] font-semibold">Supprimer mon compte</span>
              <span className="text-[13px]/[18px] text-doux">Ton profil et tes messages seront effacés.</span>
            </span>
            {suppression ? (
              <span className="flex gap-2">
                <Bouton style="contour" onClick={() => setSuppression(false)} className="px-5 py-[11px]">Annuler</Bouton>
                <Bouton onClick={() => { setSuppression(false); annoncer("La suppression sera possible avec le serveur."); }} className="px-5 py-[11px]">Oui, supprimer</Bouton>
              </span>
            ) : (
              <Bouton style="contour" onClick={() => setSuppression(true)} className="justify-center px-5 py-[11px] text-brique">Supprimer</Bouton>
            )}
          </li>
        </ul>
      </section>
    </>
  );
}
