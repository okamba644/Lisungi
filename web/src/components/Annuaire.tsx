"use client";

import { useMemo, useState } from "react";
import { correspondFiliere, correspondRecherche } from "@/lib/filieres";
import type { MentorAnnuaire } from "@/lib/types";
import { FILIERES, PAYS, VILLES } from "./Acces";
import { CarteMentor } from "./CarteMentor";
import { Icone } from "./Icones";
import { Bouton, classesEtiquette } from "./ui";

const PAYS_POPULAIRES = ["Gabon", "RDC", "Congo-Brazzaville", "Sénégal"];
const TRIS = ["Pertinence", "Prix croissant", "Prix décroissant"] as const;
const VIDE = { pays: "", ville: "", filiere: "", aide: "" };

const uniques = (v: string[]) => [...new Set(v)].sort((a, b) => a.localeCompare(b, "fr"));

function Filtre({ nom, tous, valeur, options, onChange, accent }: {
  nom: string;
  tous: string;
  valeur: string;
  options: string[];
  onChange: (v: string) => void;
  accent?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[12px]/[16px] font-semibold">{nom}</span>
      <span
        className={`relative flex items-center justify-between gap-[6px] rounded-[8px] border border-ligne px-[10px] py-[9px] text-[13px]/[18px] font-medium focus-within:outline-2 focus-within:outline-corail ${accent && valeur ? "bg-rose" : "bg-page"}`}
      >
        {valeur || tous}
        <Icone nom="bas" className="text-corail" />
        <select
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full appearance-none opacity-0"
        >
          <option value="">{tous}</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </span>
    </label>
  );
}

export function Annuaire({ mentors, paysInitial = "", villeInitiale = "" }: { mentors: MentorAnnuaire[]; paysInitial?: string; villeInitiale?: string }) {
  const [recherche, setRecherche] = useState("");
  const [f, setF] = useState({ ...VIDE, pays: paysInitial, ville: villeInitiale });
  const [tri, setTri] = useState<(typeof TRIS)[number]>("Pertinence");
  const changer = (cle: keyof typeof VIDE) => (v: string) => setF((avant) => ({ ...avant, [cle]: v }));

  const resultats = useMemo(() => {
    const liste = mentors.filter(
      (m) =>
        (!f.pays || m.pays === f.pays) &&
        (!f.ville || m.ville === f.ville) &&
        (!f.filiere || correspondFiliere(m, f.filiere)) &&
        (!f.aide || m.typesAide.includes(f.aide)) &&
        correspondRecherche(m, recherche),
    );
    // Ceux de la filière d’abord, puis ceux dont le profil en parle.
    if (tri === "Pertinence") return f.filiere ? liste.sort((a, b) => correspondFiliere(b, f.filiere) - correspondFiliere(a, f.filiere)) : liste;
    // Ceux qui n’ont pas encore de tarif restent à la fin.
    return liste.sort((a, b) => (a.tarif === null || b.tarif === null ? Number(a.tarif === null) - Number(b.tarif === null) : tri === "Prix croissant" ? a.tarif - b.tarif : b.tarif - a.tarif));
  }, [mentors, f, recherche, tri]);

  // Le pays choisi passe en tête de liste, comme sur la maquette filtrée.
  const pays = [...PAYS_POPULAIRES];
  const rang = pays.indexOf(f.pays);
  if (rang > 0) [pays[0], pays[rang]] = [pays[rang], pays[0]];

  const reinitialiser = () => {
    setF(VIDE);
    setRecherche("");
  };

  return (
    <section id="annuaire" className="contenu flex flex-col gap-[17px] py-6 lg:py-8">
      <label className="flex items-center gap-[10px] rounded-[10px] border border-ligne bg-white px-[14px] py-[13px] focus-within:outline-2 focus-within:outline-corail">
        <Icone nom="recherche" className="text-corail" />
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Chercher un mentor ou une matière"
          aria-label="Chercher un mentor ou une matière"
          className="h-[19px] w-full bg-transparent text-[14px]/[19px] outline-none placeholder:text-doux"
        />
      </label>

      <div className="flex flex-col gap-[17px] lg:flex-row lg:items-start lg:gap-6">
        <aside aria-label="Filtres" className="flex flex-col gap-[11px] rounded-[16px] border border-ligne bg-white p-4 lg:w-[265px] lg:shrink-0">
          <h2 className="flex items-center gap-2 text-[16px]/[22px] font-bold">
            <Icone nom="reglages" className="text-corail" />
            Filtres
          </h2>
          <Filtre nom="Pays / communauté" tous="Tous les pays" valeur={f.pays} options={uniques([...mentors.map((m) => m.pays), ...PAYS])} onChange={changer("pays")} accent />
          <Filtre nom="Ville au Maroc" tous="Toutes les villes" valeur={f.ville} options={uniques([...mentors.map((m) => m.ville).filter(Boolean), ...VILLES])} onChange={changer("ville")} />
          <Filtre nom="Filière" tous="Toutes les filières" valeur={f.filiere} options={uniques([...mentors.map((m) => m.filiere).filter(Boolean), ...FILIERES])} onChange={changer("filiere")} />
          <Filtre nom="Type d’aide" tous="Tous les services" valeur={f.aide} options={uniques(mentors.flatMap((m) => m.typesAide))} onChange={changer("aide")} />
          <fieldset className="flex flex-col gap-[6px]">
            <legend className="float-left text-[12px]/[16px] font-semibold text-doux">Pays populaires</legend>
            {pays.map((p) => {
              const coche = f.pays === p;
              return (
                <label key={p} className="flex w-fit cursor-pointer items-center gap-[7px] text-[13px]/[18px]">
                  <input
                    type="checkbox"
                    checked={coche}
                    onChange={() => changer("pays")(coche ? "" : p)}
                    className="size-[14px] appearance-none rounded-[3px] border border-case bg-white checked:border-corail checked:bg-corail"
                  />
                  <span className={coche ? "font-bold" : "font-medium"}>{p}</span>
                </label>
              );
            })}
          </fieldset>
          <Bouton style="contour" onClick={reinitialiser} className="justify-center px-4 py-[11px]">
            Réinitialiser
          </Bouton>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-[14px]">
          <div className="flex items-center justify-between gap-[6px]">
            <h2 aria-live="polite" className="text-[19px]/[26px] font-bold">
              {resultats.length} {resultats.length > 1 ? "mentors" : "mentor"}
            </h2>
            <label className={`relative focus-within:outline-2 focus-within:outline-corail ${classesEtiquette("blanc")}`}>
              {`${tri}  ▾`}
              <select
                aria-label="Trier les mentors"
                value={tri}
                onChange={(e) => setTri(e.target.value as typeof tri)}
                className="absolute inset-0 h-full w-full appearance-none opacity-0"
              >
                {TRIS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          {f.pays && (
            <button type="button" onClick={() => changer("pays")("")} aria-label={`Retirer le filtre ${f.pays}`} className={classesEtiquette("plein", "px-[10px] py-[5px]")}>
              {`${f.pays}   ×`}
            </button>
          )}
          {resultats.length > 0 ? (
            <div className={`grid gap-[14px] lg:gap-x-3 ${resultats.length > 1 ? "xl:grid-cols-2" : "lg:max-w-[560px]"}`}>
              {resultats.map((m) => (
                <CarteMentor key={m.slug} mentor={m} />
              ))}
            </div>
          ) : (
            <p className="rounded-[18px] border border-ligne bg-white p-5 text-[14px]/[19px] text-doux">
              {mentors.length ? "Aucun mentor ne correspond à ta recherche pour le moment. Essaie d’élargir tes filtres." : "Les premiers mentors arrivent bientôt. Reviens nous voir !"}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
