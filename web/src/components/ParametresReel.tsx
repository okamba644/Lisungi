"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { type CompteServeur } from "@/lib/serveur";
import { Champ, FILIERES, Liste, VILLES } from "./Acces";
import { annoncer } from "./Annonce";
import { CadreEspace, type LienEspace } from "./Espace";
import { BLOC, CHOIX, ETAT, TITRE } from "./FormulaireOffre";
import { Icone } from "./Icones";
import { PhotoProfil } from "./PhotoProfil";
import { useSession } from "./Session";
import { LANGUES_SITE, choisirLangue, useLangue } from "./Traduction";
import { useEnvoi } from "./envoi";
import { Bouton } from "./ui";

const MENU: LienEspace[] = [
  { href: "#profil", nom: "Mon profil" },
  { href: "#langue", nom: "Langue" },
  { href: "#notifications", nom: "Notifications" },
  { href: "#securite", nom: "Mot de passe" },
  { href: "#confidentialite", nom: "Confidentialité" },
];
const SECTION = `${BLOC} scroll-mt-4`;

/** Paramètres d’une vraie personne connectée. */
export function ParametresReel() {
  const { compte } = useSession();
  if (!compte) return null;
  return (
    <CadreEspace titre="Paramètres" menu={MENU} actif="Mon profil">
      <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Paramètres</h1>
      <Profil c={compte} />
      <Langue />
      <Avis c={compte} />
      <MotDePasse admin={compte.role === "admin"} />
      <Confidentialite admin={compte.role === "admin"} />
    </CadreEspace>
  );
}

function Profil({ c }: { c: CompteServeur }) {
  const { envoyer, erreur, occupe } = useEnvoi();
  const [photo, setPhoto] = useState<Blob>();
  const enregistrer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (photo) d.set("photo", photo, "photo.jpg");
    if (await envoyer("parametres/profil", d)) annoncer("Profil mis à jour.");
  };
  return (
    <form id="profil" onSubmit={enregistrer} className={SECTION}>
      <h2 className={TITRE}>Mon profil</h2>
      <PhotoProfil actuelle={c.photo ?? undefined} changer={setPhoto} facultative />
      <div className="grid gap-4 lg:grid-cols-2">
        <Champ nom="Prénom" cle="prenom" valeur={c.prenom} requis />
        <Champ nom="Nom" cle="nom" valeur={c.nom} requis />
        {c.role !== "admin" && <Liste nom="Ville au Maroc" cle="ville" options={VILLES} valeur={c.ville ?? undefined} />}
        {c.role === "etudiant" && <Liste nom="Filière" cle="filiere" options={FILIERES} valeur={c.filiere ?? undefined} invite="Choisis ta filière" />}
      </div>
      <p className="text-[14px]/[20px] text-doux">{`Ton adresse e-mail : ${c.email}. Pour la changer, écris à l’équipe Lisungi.`}</p>
      {c.role === "mentor" && <Link href="/espace-mentor/profil" className="text-[14px]/[20px] font-semibold text-brique underline underline-offset-2">Modifier ma présentation et mes horaires</Link>}
      {erreur}
      <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[13px] lg:self-start">Enregistrer</Bouton>
    </form>
  );
}

function Langue() {
  const langue = useLangue();
  return (
    <section id="langue" className={SECTION}>
      <h2 className={TITRE}>Langue de l’application</h2>
      <div role="radiogroup" aria-label="Langue" className="grid grid-cols-2 gap-2 lg:gap-3">
        {LANGUES_SITE.map((l) => (
          <label key={l.code} lang={l.code} className={`flex cursor-pointer items-center justify-center rounded-[14px] px-2 py-4 text-[17px]/[23px] ${CHOIX} ${ETAT(l.code === langue)} ${l.code === langue ? "font-bold" : "font-semibold"}`}>
            <input type="radio" name="langue" className="sr-only" checked={l.code === langue} onChange={() => void choisirLangue(l.code, true)} />
            {/* Le mot ne se traduit pas : chacun reconnaît sa langue. */}
            <span>{`${l.nom}\u200b`}</span>
          </label>
        ))}
      </div>
      <p className="text-[14px]/[20px] text-doux">Le site change tout de suite. L’arabe arrivera plus tard.</p>
    </section>
  );
}

const AVIS = [
  { cle: "avis_messages", nom: "Nouveaux messages", texte: "Quand quelqu’un t’écrit" },
  { cle: "avis_seances", nom: "Demandes et séances", texte: "Nouvelle demande, confirmation, rappel" },
] as const;

function Avis({ c }: { c: CompteServeur }) {
  const { envoyer, erreur, occupe } = useEnvoi();
  return (
    <section id="notifications" className={SECTION}>
      <h2 className={TITRE}>Notifications par e-mail</h2>
      {AVIS.map((a) => (
        <label key={a.cle} className="flex cursor-pointer items-center justify-between gap-4">
          <span className="flex flex-col gap-px">
            <span className="text-[15px]/[20px] font-semibold">{a.nom}</span>
            <span className="text-[13px]/[18px] text-doux">{a.texte}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={c[a.cle]}
            disabled={occupe}
            onChange={async (e) => { if (await envoyer("parametres/avis", { avis_messages: c.avis_messages, avis_seances: c.avis_seances, [a.cle]: e.target.checked })) annoncer("Choix enregistré."); }}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-case transition-colors before:absolute before:top-[3px] before:left-[3px] before:size-[22px] before:rounded-full before:bg-white before:transition-transform checked:bg-corail checked:before:translate-x-5"
          />
        </label>
      ))}
      {erreur}
    </section>
  );
}

function MotDePasse({ admin }: { admin: boolean }) {
  const { envoyer, erreur, occupe } = useEnvoi();
  const min = admin ? 12 : 8;
  return (
    <form
      id="securite"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (await envoyer("parametres/mot-de-passe", Object.fromEntries(new FormData(f)))) {
          f.reset();
          annoncer("Mot de passe changé.");
        }
      }}
      className={SECTION}
    >
      <h2 className={TITRE}>Mot de passe</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Champ nom="Mot de passe actuel" cle="actuel" type="password" exemple="••••••••" requis />
        <Champ nom="Nouveau mot de passe" cle="nouveau" type="password" exemple="••••••••" aide={`${min} caractères minimum. Tes autres appareils seront déconnectés.`} requis min={min} />
      </div>
      {erreur}
      <Bouton type="submit" style="contour" disabled={occupe} className="justify-center px-6 py-[13px] lg:self-start">Changer le mot de passe</Bouton>
    </form>
  );
}

function Confidentialite({ admin }: { admin: boolean }) {
  const { envoyer, erreur, occupe } = useEnvoi();
  const [sur, setSur] = useState(false);
  return (
    <section id="confidentialite" className={SECTION}>
      <h2 className={TITRE}>Confidentialité</h2>
      {[
        { href: "/confidentialite", nom: "Politique de confidentialité", icone: "bouclier" as const },
        { href: "/confidentialite#conditions", nom: "Conditions d’utilisation", icone: "document" as const },
      ].map((l) => (
        <Link key={l.href} href={l.href} className="flex items-center gap-3 border-b border-ligne pb-4 text-[15px]/[20px] font-semibold hover:text-brique">
          <Icone nom={l.icone} className="text-corail" />
          {l.nom}
          <Icone nom="fleche" className="ml-auto" />
        </Link>
      ))}
      {!admin && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <span className="flex flex-col gap-px">
              <span className="text-[15px]/[20px] font-semibold">Supprimer mon compte</span>
              <span className="text-[13px]/[18px] text-doux">Tout est effacé pour toujours.</span>
            </span>
            {!sur && <Bouton style="contour" onClick={() => setSur(true)} className="justify-center px-5 py-[11px] text-brique">Supprimer</Bouton>}
          </div>
          {sur && (
            <form onSubmit={(e) => { e.preventDefault(); void envoyer("parametres/supprimer", Object.fromEntries(new FormData(e.currentTarget))); }} className="flex flex-col gap-3 rounded-[14px] bg-sable p-4">
              <Champ nom="Ton mot de passe, pour confirmer" cle="actuel" type="password" requis />
              {erreur}
              <div className="flex flex-wrap gap-2">
                <Bouton style="contour" onClick={() => setSur(false)} className="px-5 py-[11px]">Annuler</Bouton>
                <Bouton type="submit" disabled={occupe} className="px-5 py-[11px]">Oui, supprimer mon compte</Bouton>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
