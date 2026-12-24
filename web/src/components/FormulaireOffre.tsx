"use client";

import { useState, type ReactNode } from "react";
import { CHAMP, Champ, Liste } from "./Acces";
import { useRouter } from "next/navigation";
import { annoncer } from "./Annonce";
import { Bouton } from "./ui";

const FORMATS = [
  { nom: "En ligne", texte: "Par appel vidéo" },
  { nom: "En présentiel", texte: "Dans ta ville" },
  { nom: "Les deux", texte: "L’étudiant choisit" },
];
export const LANGUES = ["Français", "Anglais", "Arabe", "Darija", "Lingala"];
export const JOURS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];

export const BLOC = "flex min-w-0 flex-col gap-4 rounded-[18px] border border-ligne bg-white p-[18px] lg:p-6";
export const TITRE = "text-[20px]/[27px] font-bold";
export const CHOIX = "cursor-pointer border has-focus-visible:outline-2 has-focus-visible:outline-corail";
export const ETAT = (choisi: boolean) => (choisi ? "border-corail bg-rose" : "border-ligne bg-white hover:bg-page");

export function Groupe({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="pb-[6px] text-[14px]/[19px] font-semibold">{nom}</legend>
      {children}
    </fieldset>
  );
}

/** Choix multiples : langues du cours, jours disponibles. */
export function Plusieurs({ nom, options, depart, cle }: { nom: string; options: string[]; depart: string[]; cle?: string }) {
  const [choisis, setChoisis] = useState(depart);
  return (
    <Groupe nom={nom}>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const oui = choisis.includes(o);
          return (
            <label key={o} className={`rounded-full px-[14px] py-[10px] text-[14px]/[19px] font-semibold ${CHOIX} ${ETAT(oui)}`}>
              <input type="checkbox" name={cle} value={o} className="sr-only" checked={oui} onChange={() => setChoisis(oui ? choisis.filter((c) => c !== o) : [...choisis, o])} />
              {o}
            </label>
          );
        })}
      </div>
    </Groupe>
  );
}

export function FormulaireOffre() {
  const router = useRouter();
  const [format, setFormat] = useState("Les deux");
  return (
    <form onSubmit={(e) => { e.preventDefault(); annoncer("Ton offre est prête."); router.push("/espace-mentor#offres"); }} className="flex flex-col gap-[14px]">
      <section className={BLOC}>
        <h2 className={TITRE}>Le cours</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Intitulé du cours" valeur="Développement full-stack" requis />
          <Liste nom="Catégorie" options={["Cours", "Langue", "Instrument", "Autre loisir"]} />
        </div>
        <label className="flex flex-col gap-[6px]">
          <span className="text-[14px]/[19px] font-semibold">Description</span>
          <textarea
            defaultValue="On construit une application web du début à la fin, à partir de ton projet."
            className={`${CHAMP.replace("h-[47px]", "h-[96px]")} resize-none py-3`}
          />
        </label>
        <Plusieurs nom="Langue du cours" options={LANGUES} depart={["Français"]} />
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>En ligne ou en présentiel</h2>
        <div role="radiogroup" aria-label="Format du cours" className="grid gap-2 lg:grid-cols-3 lg:gap-3">
          {FORMATS.map((f) => (
            <label key={f.nom} className={`flex flex-col gap-[2px] rounded-[14px] p-[14px] ${CHOIX} ${ETAT(format === f.nom)}`}>
              <input type="radio" name="format" className="sr-only" checked={format === f.nom} onChange={() => setFormat(f.nom)} />
              <span className="text-[16px]/[22px] font-bold">{f.nom}</span>
              <span className="text-[13px]/[18px] text-doux">{f.texte}</span>
            </label>
          ))}
        </div>
        {format !== "En ligne" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Liste nom="Ville" options={["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"]} />
            <Champ nom="Lieu de rendez-vous" exemple="Bibliothèque, campus, café" />
          </div>
        )}
      </section>

      <section className={BLOC}>
        <h2 className={TITRE}>Horaires et tarif</h2>
        <Plusieurs nom="Jours disponibles" options={JOURS} depart={["Mar.", "Jeu."]} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Champ nom="De" type="time" valeur="18:00" />
          <Champ nom="À" type="time" valeur="20:30" />
          <Liste nom="Durée" options={["1 heure", "1 h 30", "2 heures"]} />
          <Champ nom="Tarif par heure (DH)" type="number" valeur="150" requis />
        </div>
      </section>

      <Bouton type="submit" className="justify-center px-6 py-[15px] lg:self-start">
        Publier mon offre
      </Bouton>
    </form>
  );
}
