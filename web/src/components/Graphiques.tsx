"use client";

import { useState, type ReactNode } from "react";
import { TITRE_CARTE } from "./Espace";
import { Attente, useDonnees } from "./donnees";

/* Deux couleurs vérifiées pour rester distinctes, y compris pour les personnes daltoniennes. */
const CORAIL = "#c8371f";
const VIOLET = "#6b4a9c";

type Donnees = {
  affaires: { total: number; donnes: number; a_venir: number; ce_mois: number; cours: number; mois: { mois: string; n: number }[] };
  inscriptions: { lundi: string; etudiants: number; mentors: number }[];
  seances: { lundi: string; n: number }[];
  filieres: { nom: string; n: number }[];
  statuts: { nom: string; n: number }[];
};
type Serie = { nom: string; couleur: string; valeurs: number[] };

const court = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
const nomMois = (d: string, long = false) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", long ? { month: "long", year: "numeric" } : { month: "short" });
/** « 12 450 DH » */
export const dirhams = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} DH`;
const STATUTS: [string, string][] = [["demandee", "En attente"], ["confirmee", "Confirmée"], ["terminee", "Terminée"], ["refusee", "Refusée"], ["annulee", "Annulée"]];

/** Trois ou quatre repères ronds, de zéro au-dessus du maximum. */
function echelle(max: number) {
  let pas = 1;
  for (let d = 1; max / pas > 4; d *= 10) for (const m of [1, 2, 5]) if (max / pas > 4) pas = m * d;
  const haut = Math.max(pas, Math.ceil(max / pas) * pas);
  return Array.from({ length: haut / pas + 1 }, (_, i) => i * pas);
}

function Cadre({ titre, sousTitre, vide, table, children }: { titre: string; sousTitre: string; vide?: string; table: { tetes: string[]; lignes: (string | number)[][] }; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-[16px] border border-ligne bg-white p-[17px]">
      <div>
        <h2 className={TITRE_CARTE}>{titre}</h2>
        <p className="text-[14px]/[20px] text-doux">{sousTitre}</p>
      </div>
      {vide ? <p className="flex min-h-[150px] items-center text-[15px]/[22px] text-doux">{vide}</p> : (
        <>
          {children}
          <details className="mt-auto text-[13px]/[18px]">
            <summary className="w-fit cursor-pointer font-semibold text-brique underline underline-offset-2">Voir les chiffres</summary>
            <table className="mt-2 w-full border-collapse text-left">
              <thead><tr>{table.tetes.map((t) => <th key={t} scope="col" className="border-b border-ligne py-1 pr-3 font-semibold">{t}</th>)}</tr></thead>
              <tbody>{table.lignes.map((l) => <tr key={l[0]}>{l.map((v, i) => <td key={i} className="border-b border-ligne py-1 pr-3 tabular-nums">{v}</td>)}</tr>)}</tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

/** Colonnes par semaine. Avec deux séries, elles s’empilent. */
function Colonnes({ jours, series, nom = court, titre = (j) => `Semaine du ${court(j)}`, valeur = String, large }: { jours: string[]; series: Serie[]; nom?: (j: string) => string; titre?: (j: string) => string; valeur?: (n: number) => string; large?: boolean }) {
  const [vu, setVu] = useState<number>();
  const totaux = jours.map((_, i) => series.reduce((t, s) => t + s.valeurs[i], 0));
  const reperes = echelle(Math.max(...totaux));
  const haut = reperes[reperes.length - 1];
  return (
    <div>
      {series.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 pb-3 text-[13px]/[18px] font-medium">
          {series.map((s) => <li key={s.nom} className="flex items-center gap-[7px]"><span className="size-[10px] rounded-[3px]" style={{ background: s.couleur }} />{s.nom}</li>)}
        </ul>
      )}
      <div className={`relative ${large ? "ml-14" : "ml-7"} h-[160px]`} onMouseLeave={() => setVu(undefined)}>
        {reperes.map((r) => (
          <div key={r} className="absolute inset-x-0 border-t border-ligne" style={{ bottom: `${(r / haut) * 100}%` }}>
            <span className={`absolute top-[-9px] ${large ? "-left-14 w-12" : "-left-7 w-5"} text-right text-[12px]/[17px] text-doux tabular-nums`}>{r.toLocaleString("fr-FR")}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex">
          {jours.map((j, i) => (
            <button
              key={j}
              type="button"
              aria-label={`${titre(j)} : ${series.map((s) => `${s.nom} ${valeur(s.valeurs[i])}`).join(", ")}`}
              onMouseEnter={() => setVu(i)}
              onFocus={() => setVu(i)}
              onBlur={() => setVu(undefined)}
              onClick={() => setVu(i)}
              className={`relative flex h-full flex-1 cursor-default flex-col items-center justify-end gap-[2px] rounded-[6px] ${vu === i ? "bg-page/70" : ""}`}
            >
              {[...series].reverse().filter((s) => s.valeurs[i] > 0).map((s, k) => (
                <span key={s.nom} className={`pousser w-[min(24px,62%)] ${k === 0 ? "rounded-t-[4px]" : ""}`} style={{ height: `calc(${(s.valeurs[i] / haut) * 100}% - ${k ? 2 : 0}px)`, background: s.couleur }} />
              ))}
              {vu === i && (
                <span className={`pointer-events-none absolute bottom-[calc(100%+6px)] z-10 flex w-max flex-col items-start gap-[2px] rounded-[10px] bg-prune px-3 py-2 text-left text-[13px]/[18px] text-white ${i < 2 ? "left-0" : i > jours.length - 3 ? "right-0" : ""}`}>
                  <span className="font-semibold">{titre(j)}</span>
                  {series.map((s) => <span key={s.nom}>{`${s.nom} : ${valeur(s.valeurs[i])}`}</span>)}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className={`${large ? "ml-14" : "ml-7"} flex pt-[6px]`}>
        {jours.map((j, i) => <span key={j} className={`flex-1 text-center text-[11px]/[15px] text-doux ${i % 2 && jours.length > 6 ? "max-lg:invisible" : ""}`}>{nom(j)}</span>)}
      </div>
    </div>
  );
}

/** Barres horizontales : le nom au-dessus, le nombre au bout. */
function Barres({ lignes }: { lignes: { nom: string; n: number }[] }) {
  const max = Math.max(...lignes.map((l) => l.n), 1);
  return (
    <ul className="flex flex-col gap-[10px]">
      {lignes.map((l) => (
        <li key={l.nom} className="flex flex-col gap-1">
          <span className="text-[13px]/[18px] font-medium break-words">{l.nom}</span>
          <span className="flex items-center gap-2">
            <span className="h-[14px] rounded-r-[4px]" style={{ width: `calc((100% - 44px) * ${l.n / max})`, background: CORAIL }} />
            <span className="text-[13px]/[18px] font-bold tabular-nums">{l.n}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Le chiffre d’affaires : la somme des cours acceptés, puis mois par mois. */
export function Affaires({ a }: { a: Donnees["affaires"] }) {
  return (
    <>
      <section className="flex min-w-0 flex-col justify-between gap-5 rounded-[16px] bg-prune p-5 text-white lg:p-7">
        <div className="flex flex-col gap-2">
          <h2 className="text-[17px]/[23px] font-semibold text-white/85">Chiffre d’affaires</h2>
          <p className="titre text-[48px]/[52px] break-words lg:text-[68px]/[72px]">{dirhams(a.total)}</p>
          <p className="text-[15px]/[21px] text-white/85">{a.cours ? `La somme de ${a.cours} cours ${a.cours > 1 ? "acceptés" : "accepté"}.` : "Aucun cours accepté pour l’instant."}</p>
        </div>
        <dl className="grid grid-cols-3 gap-3 border-t border-white/20 pt-4">
          {[["Ce mois-ci", a.ce_mois], ["Cours donnés", a.donnes], ["Cours à venir", a.a_venir]].map(([nom, n]) => (
            <div key={nom} className="flex min-w-0 flex-col gap-1">
              <dt className="text-[13px]/[18px] text-white/80">{nom}</dt>
              <dd className="text-[17px]/[23px] font-bold break-words lg:text-[20px]/[26px]">{dirhams(Number(n))}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Cadre titre="Chiffre d’affaires par mois" sousTitre="Cours acceptés, selon la date du cours, en DH" vide={a.mois.some((x) => x.n) ? undefined : "Aucun cours accepté sur cette période."} table={{ tetes: ["Mois", "Montant"], lignes: a.mois.map((x) => [nomMois(x.mois, true), dirhams(x.n)]) }}>
        <Colonnes large jours={a.mois.map((x) => x.mois)} nom={(j) => nomMois(j)} titre={(j) => nomMois(j, true)} valeur={dirhams} series={[{ nom: "Cours acceptés", couleur: CORAIL, valeurs: a.mois.map((x) => x.n) }]} />
      </Cadre>
    </>
  );
}

export function Graphiques() {
  const { donnees: d, erreur } = useDonnees<Donnees>("admin/graphiques");
  if (!d) return <Attente erreur={erreur} />;
  const i = d.inscriptions;
  const filieres = d.filieres.length > 6 ? [...d.filieres.slice(0, 5), { nom: "Autres filières", n: d.filieres.slice(5).reduce((t, f) => t + f.n, 0) }] : d.filieres;
  const statuts = STATUTS.map(([cle, nom]) => ({ nom, n: d.statuts.find((s) => s.nom === cle)?.n ?? 0 }));
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Affaires a={d.affaires} />
      <Cadre titre="Nouvelles inscriptions" sousTitre="Par semaine, depuis deux mois" vide={i.some((x) => x.etudiants + x.mentors) ? undefined : "Aucune inscription sur cette période."} table={{ tetes: ["Semaine du", "Étudiants", "Mentors"], lignes: i.map((x) => [court(x.lundi), x.etudiants, x.mentors]) }}>
        <Colonnes jours={i.map((x) => x.lundi)} series={[{ nom: "Étudiants", couleur: CORAIL, valeurs: i.map((x) => x.etudiants) }, { nom: "Mentors", couleur: VIOLET, valeurs: i.map((x) => x.mentors) }]} />
      </Cadre>
      <Cadre titre="Séances confirmées" sousTitre="Par semaine, passées et à venir" vide={d.seances.some((x) => x.n) ? undefined : "Aucune séance confirmée sur cette période."} table={{ tetes: ["Semaine du", "Séances"], lignes: d.seances.map((x) => [court(x.lundi), x.n]) }}>
        <Colonnes jours={d.seances.map((x) => x.lundi)} series={[{ nom: "Séances", couleur: CORAIL, valeurs: d.seances.map((x) => x.n) }]} />
      </Cadre>
      <Cadre titre="Filières des étudiants" sousTitre="Les plus fréquentes" vide={filieres.length ? undefined : "Aucun étudiant inscrit pour l’instant."} table={{ tetes: ["Filière", "Étudiants"], lignes: d.filieres.map((f) => [f.nom, f.n]) }}>
        <Barres lignes={filieres} />
      </Cadre>
      <Cadre titre="Réponses aux demandes" sousTitre="Toutes les séances demandées" vide={d.statuts.length ? undefined : "Personne n’a encore réservé de séance."} table={{ tetes: ["Statut", "Séances"], lignes: statuts.map((s) => [s.nom, s.n]) }}>
        <Barres lignes={statuts} />
      </Cadre>
    </div>
  );
}
