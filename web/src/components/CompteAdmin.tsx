"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { appeler, type CompteGere } from "@/lib/serveur";
import { ANNEES, CHAMP, Champ, Liste, PAYS, VILLES } from "./Acces";
import { MENU_ADMIN_REEL } from "./AdminReel";
import { annoncer } from "./Annonce";
import { CadreEspace } from "./Espace";
import { BLOC, TITRE } from "./FormulaireOffre";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette } from "./ui";

/** Créer (?role=mentor) ou modifier (?id=12) un étudiant ou un mentor. */
export function CompteAdmin() {
  const q = useSearchParams();
  const id = /^\d+$/.test(q.get("id") ?? "") ? q.get("id")! : "";
  const { donnees, erreur, remplacer } = useDonnees<CompteGere>(id ? `admin/comptes/${id}` : null);
  const role = donnees?.role ?? (q.get("role") === "mentor" ? "mentor" : "etudiant");
  const nom = role === "mentor" ? "mentor" : "étudiant";
  return (
    <CadreEspace titre="Super admin" menu={MENU_ADMIN_REEL} actif={role === "mentor" ? "Mentors" : "Étudiants"}>
      <Bouton href={role === "mentor" ? "/admin/mentors?voir=traites" : "/admin/etudiants"} style="carre" className="self-start px-[14px] py-[11px]">{"←  Retour à la liste"}</Bouton>
      <header className="flex flex-col items-start gap-2">
        <h1 className="titre max-w-full text-[37px]/[39px] break-words lg:text-[52px]/[55px]">{id ? (donnees ? `${donnees.prenom} ${donnees.nom}`.trim() || donnees.email : "Un compte") : `Ajouter un ${nom}.`}</h1>
        {donnees && !donnees.actif && <Etiquette ton="sable">Compte bloqué</Etiquette>}
      </header>
      {id && !donnees ? <Attente erreur={erreur} /> : (
        <>
          <Fiche key={donnees?.id ?? role} c={donnees} role={role} />
          {donnees && <Actions c={donnees} remplacer={remplacer} />}
        </>
      )}
    </CadreEspace>
  );
}

function Fiche({ c, role }: { c?: CompteGere; role: "etudiant" | "mentor" }) {
  const router = useRouter();
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const envoyer = async (d: FormData) => {
    setErreur("");
    setOccupe(true);
    try {
      await appeler(`admin/comptes${c ? `/${c.id}` : ""}`, { ...Object.fromEntries(d), role });
      annoncer(c ? "Compte mis à jour." : "Compte créé.");
      router.push(role === "mentor" ? "/admin/mentors?voir=traites" : "/admin/etudiants");
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
    }
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); void envoyer(new FormData(e.currentTarget)); }} className="flex flex-col gap-[14px]">
      <section className={BLOC}>
        <h2 className={TITRE}>Informations</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Prénom" cle="prenom" valeur={c?.prenom} requis />
          <Champ nom="Nom" cle="nom" valeur={c?.nom} requis />
          <Champ nom="Adresse e-mail" cle="email" type="email" valeur={c?.email} requis />
          <Liste nom="Ville au Maroc" cle="ville" options={VILLES} valeur={c?.ville ?? undefined} />
          <Liste nom="Nationalité" cle="nationalite" options={PAYS} valeur={c?.nationalite ?? undefined} invite="Choisis un pays" />
          <Liste nom="Au Maroc depuis" cle="au_maroc_depuis" options={ANNEES} valeur={c?.au_maroc_depuis ? String(c.au_maroc_depuis) : undefined} invite="Choisis l’année" />
          {role === "etudiant" && <Champ nom="Filière" cle="filiere" valeur={c?.filiere ?? undefined} requis />}
          {role === "mentor" && (!c || c.dossier) && <Champ nom="Formation" cle="formation" valeur={c?.formation ?? undefined} requis />}
        </div>
        {role === "mentor" && (!c || c.dossier) && (
          <label className="flex flex-col gap-[6px]">
            <span className="text-[14px]/[19px] font-semibold">Présentation</span>
            <textarea name="description" required maxLength={3000} defaultValue={c?.description ?? ""} className={`${CHAMP.replace("h-[47px]", "h-[120px]")} resize-none py-3`} />
          </label>
        )}
        {role === "mentor" && !c && <p className="rounded-[12px] bg-sable p-3 text-[14px]/[20px] font-medium">Un mentor ajouté par toi est accepté tout de suite. Il ajoutera lui-même sa photo, ses horaires et ses offres.</p>}
      </section>
      <section className={BLOC}>
        <h2 className={TITRE}>{c ? "Changer son mot de passe" : "Premier mot de passe"}</h2>
        <Champ nom={c ? "Nouveau mot de passe (facultatif)" : "Mot de passe"} cle="mot_de_passe" type="password" aide={c ? "Laisse vide pour garder l’actuel. S’il change, la personne est déconnectée partout." : "8 caractères minimum. Donne-le à la personne, elle le changera dans ses paramètres."} min={8} requis={!c} />
      </section>
      {erreur && <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p>}
      <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] lg:self-start">{c ? "Enregistrer" : "Créer le compte"}</Bouton>
    </form>
  );
}

function Actions({ c, remplacer }: { c: CompteGere; remplacer: (c: CompteGere) => void }) {
  const router = useRouter();
  const [sur, setSur] = useState(false);
  const agir = (travail: Promise<void>) => travail.catch((e: Error) => { setSur(false); annoncer(e.message); });
  const bloquer = async () => {
    remplacer(await appeler<CompteGere>(`admin/comptes/${c.id}/actif`, { actif: !c.actif }));
    annoncer(c.actif ? "Compte bloqué." : "Compte débloqué.");
  };
  const supprimer = async () => {
    await appeler(`admin/comptes/${c.id}/supprimer`, {});
    annoncer("Compte supprimé.");
    router.push(c.role === "mentor" ? "/admin/mentors?voir=traites" : "/admin/etudiants");
  };
  return (
    <section className={BLOC}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-px">
          <h2 className="text-[16px]/[22px] font-bold">{c.actif ? "Bloquer ce compte" : "Débloquer ce compte"}</h2>
          <p className="text-[14px]/[20px] text-doux">{c.actif ? "La personne ne peut plus se connecter et disparaît de l’annuaire. Rien n’est effacé." : "La personne pourra de nouveau se connecter."}</p>
        </div>
        <Bouton style="contour" onClick={() => void agir(bloquer())} className="justify-center px-5 py-[11px]">{c.actif ? "Bloquer" : "Débloquer"}</Bouton>
      </div>
      <hr className="border-ligne" />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-px">
          <h2 className="text-[16px]/[22px] font-bold">Supprimer ce compte</h2>
          <p className="text-[14px]/[20px] text-doux">Le compte, sa photo, ses diplômes et ses offres sont effacés pour toujours.</p>
        </div>
        {sur ? (
          <div className="flex gap-2">
            <Bouton style="contour" onClick={() => setSur(false)} className="px-5 py-[11px]">Annuler</Bouton>
            <Bouton onClick={() => void agir(supprimer())} className="px-5 py-[11px]">Oui, supprimer</Bouton>
          </div>
        ) : (
          <Bouton style="contour" onClick={() => setSur(true)} className="justify-center px-5 py-[11px] text-brique">Supprimer</Bouton>
        )}
      </div>
    </section>
  );
}
