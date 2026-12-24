"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, DUREES, type Fiche, type OffreReelle } from "@/lib/mentors-reels";
import { appeler } from "@/lib/serveur";
import { CHAMP, Champ, Liste } from "./Acces";
import { MENU_REEL } from "./AccueilMentor";
import { annoncer } from "./Annonce";
import { CadreEspace } from "./Espace";
import { BLOC, CHOIX, ETAT, LANGUES, Plusieurs, TITRE } from "./FormulaireOffre";
import { Attente, useDonnees } from "./donnees";
import { Bouton } from "./ui";

export const VILLES = ["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"];
const CHOIX_FORMAT = [
  { cle: "en_ligne", nom: "En ligne", texte: "Par appel vidéo" },
  { cle: "presentiel", nom: "En présentiel", texte: "Dans ta ville" },
  { cle: "les_deux", nom: "Les deux", texte: "L’étudiant choisit" },
] as const;

/** Créer une offre, ou modifier la sienne : /espace-mentor/proposer?offre=12 */
export function OffreReel() {
  const id = Number(useSearchParams().get("offre")) || 0;
  const { donnees: f, erreur } = useDonnees<Fiche>("mentor");
  const offre = f?.offres.find((o) => o.id === id);
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_REEL} actif={id ? "" : "Créer une offre"}>
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">{id ? "Modifie ton offre." : "Crée ton offre."}</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Un cours, une langue ou un loisir : dis ce que tu proposes et à quel prix.</p>
      </header>
      {!f || (id && !offre) ? <Attente erreur={erreur ?? (f ? "Cette offre n’existe plus." : undefined)} /> : <Formulaire key={id} f={f} offre={offre} />}
    </CadreEspace>
  );
}

function Formulaire({ f, offre: o }: { f: Fiche; offre?: OffreReelle }) {
  const router = useRouter();
  const [format, setFormat] = useState<string>(o?.format ?? "en_ligne");
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const envoyer = async (d: FormData) => {
    setErreur("");
    setOccupe(true);
    try {
      await appeler(`mentor/offres${o ? `/${o.id}` : ""}`, d);
      annoncer(o ? "Ton offre est à jour." : "Ton offre est en ligne !");
      router.push("/espace-mentor");
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
    }
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        d.set("categorie", Object.entries(CATEGORIES).find(([, n]) => n === d.get("categorie"))?.[0] ?? "");
        d.set("duree", Object.entries(DUREES).find(([, n]) => n === d.get("duree"))?.[0] ?? "");
        void envoyer(d);
      }}
      className="flex flex-col gap-[14px]"
    >
      <section className={BLOC}>
        <h2 className={TITRE}>Le cours</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Intitulé du cours" cle="intitule" exemple="Algorithmique pour débutants" valeur={o?.intitule} requis />
          <Liste nom="Catégorie" cle="categorie" options={Object.values(CATEGORIES)} valeur={o && CATEGORIES[o.categorie]} />
        </div>
        <label className="flex flex-col gap-[6px]">
          <span className="text-[14px]/[19px] font-semibold">Description</span>
          <textarea name="description" required maxLength={2000} defaultValue={o?.description} placeholder="Ce que l’étudiant va apprendre, et comment se passe une séance" className={`${CHAMP.replace("h-[47px]", "h-[110px]")} resize-none py-3`} />
        </label>
        <Plusieurs nom="Langue du cours" cle="langues[]" options={LANGUES} depart={o?.langues ?? f.langues.slice(0, 1)} />
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>En ligne ou en présentiel</h2>
        <div role="radiogroup" aria-label="Format du cours" className="grid gap-2 lg:grid-cols-3 lg:gap-3">
          {CHOIX_FORMAT.map((x) => (
            <label key={x.cle} className={`flex flex-col gap-[2px] rounded-[14px] p-[14px] ${CHOIX} ${ETAT(format === x.cle)}`}>
              <input type="radio" name="format" value={x.cle} className="sr-only" checked={format === x.cle} onChange={() => setFormat(x.cle)} />
              <span className="text-[16px]/[22px] font-bold">{x.nom}</span>
              <span className="text-[13px]/[18px] text-doux">{x.texte}</span>
            </label>
          ))}
        </div>
        {format !== "en_ligne" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Liste nom="Ville" cle="ville" options={VILLES} valeur={o?.ville ?? f.ville ?? undefined} />
            <Champ nom="Lieu de rendez-vous (facultatif)" cle="lieu" exemple="Bibliothèque, campus, café" aide="Tout le monde le voit : ne mets pas ton adresse personnelle." valeur={o?.lieu ?? undefined} />
          </div>
        )}
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>Durée et tarif</h2>
        <div className="grid grid-cols-2 gap-4">
          <Liste nom="Durée d’une séance" cle="duree" options={Object.values(DUREES)} valeur={o && DUREES[o.duree as keyof typeof DUREES]} />
          <Champ nom="Tarif par heure (DH)" cle="tarif" type="number" exemple="100" aide="Mets 0 si c’est gratuit." valeur={o && String(o.tarif)} requis />
        </div>
      </section>

      {erreur && <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p>}
      <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] lg:self-start">{o ? "Enregistrer" : "Publier mon offre"}</Bouton>
    </form>
  );
}
