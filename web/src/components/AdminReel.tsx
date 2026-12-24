"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { appeler, dateServeur, type DossierComplet, type DossierResume, type Statut } from "@/lib/serveur";
import { DecisionDossier } from "./DecisionDossier";
import { Avatar, CARTE, CadreEspace, TITRE_CARTE } from "./Espace";
import { JOURS } from "./FormulaireOffre";
import { Icone } from "./Icones";
import { Bouton, Etiquette } from "./ui";

const MENU = [
  { href: "/admin", nom: "Résumé" },
  { href: "/admin/mentors", nom: "Mentors" },
];
const STATUTS: Record<Statut, { nom: string; ton: "sable" | "rose" | "contour" }> = {
  a_valider: { nom: "À valider", ton: "sable" },
  valide: { nom: "Validé", ton: "rose" },
  refuse: { nom: "Refusé", ton: "contour" },
};

function useDonnees<T>(chemin: string | null) {
  const [etat, setEtat] = useState<{ donnees?: T; erreur?: string }>({});
  useEffect(() => {
    if (!chemin) return;
    let actuel = true;
    appeler<T>(chemin)
      .then((donnees) => actuel && setEtat({ donnees }))
      .catch((e: Error) => actuel && setEtat({ erreur: e.message }));
    return () => {
      actuel = false;
    };
  }, [chemin]);
  return { ...etat, remplacer: (donnees: T) => setEtat({ donnees }) };
}

function Attente({ erreur }: { erreur?: string }) {
  return <p role="status" className="text-[15px]/[22px] text-doux">{erreur ?? "Un instant…"}</p>;
}

function ListeDossiers({ dossiers, vide }: { dossiers: DossierResume[]; vide: string }) {
  if (!dossiers.length) return <p className="text-[15px]/[22px] text-doux">{vide}</p>;
  return (
    <ul className="flex flex-col">
      {dossiers.map((d) => (
        <li key={d.id} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar photo={d.photo ?? undefined} nom={d.nom} />
            <div className="flex min-w-0 flex-col gap-px">
              <p className="text-[16px]/[22px] font-bold break-words">{d.nom}</p>
              <p className="text-[14px]/[19px] break-words text-doux">{d.formation}</p>
              <p className="text-[13px]/[18px] font-medium text-doux">{`Reçu le ${dateServeur(d.envoye_le)}`}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Etiquette ton={STATUTS[d.statut].ton}>{STATUTS[d.statut].nom}</Etiquette>
            <Bouton href={`/admin/dossier?id=${d.id}`} style={d.statut === "a_valider" ? "plein" : "contour"} className="px-4 py-[11px]">Voir le dossier</Bouton>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ResumeReel() {
  const { donnees: r, erreur } = useDonnees<{ etudiants: number; mentors: number; a_valider: number; seances: number }>("admin/resume");
  const { donnees: dossiers } = useDonnees<DossierResume[]>("admin/dossiers");
  const n = r?.a_valider ?? 0;
  return (
    <CadreEspace titre="Super admin" menu={MENU} actif="Résumé">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-prune p-[18px] text-white">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">SUPER ADMIN</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Toute l’activité.</h1>
        <p className="text-[15px]/[20px] text-white/80 lg:text-[17px]/[23px]">
          {n === 0 ? "Aucun dossier n’attend ta validation." : n === 1 ? "1 mentor attend ta validation." : `${n} mentors attendent ta validation.`}
        </p>
        <Bouton href="/admin/mentors" className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">Voir les dossiers</Bouton>
      </section>
      {r ? (
        <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {[{ n: r.etudiants, nom: "Étudiants" }, { n: r.mentors, nom: "Mentors validés" }, { n: r.a_valider, nom: "Dossiers à valider" }, { n: r.seances, nom: "Séances" }].map((i) => (
            <li key={i.nom} className="flex flex-col gap-1 rounded-[14px] border border-ligne bg-white p-[14px]">
              <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
              <span className="titre text-[32px]/[36px]">{i.n}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Attente erreur={erreur} />
      )}
      {dossiers && (
        <section className={CARTE}>
          <h2 className={TITRE_CARTE}>Mentors à valider</h2>
          <ListeDossiers dossiers={dossiers.filter((d) => d.statut === "a_valider")} vide="Les nouveaux dossiers arriveront ici." />
        </section>
      )}
    </CadreEspace>
  );
}

export function DossiersReel() {
  const { donnees, erreur } = useDonnees<DossierResume[]>("admin/dossiers");
  return (
    <CadreEspace titre="Super admin" menu={MENU} actif="Mentors">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Dossiers des mentors.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Chaque personne qui s’inscrit comme mentor arrive ici. Son espace s’ouvre quand tu valides.</p>
      </header>
      {donnees ? (
        <>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>À valider</h2>
            <ListeDossiers dossiers={donnees.filter((d) => d.statut === "a_valider")} vide="Aucun dossier en attente." />
          </section>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Déjà traités</h2>
            <ListeDossiers dossiers={donnees.filter((d) => d.statut !== "a_valider")} vide="Tu n’as encore traité aucun dossier." />
          </section>
        </>
      ) : (
        <Attente erreur={erreur} />
      )}
    </CadreEspace>
  );
}

const taille = (o: number) => (o < 1e6 ? `${Math.max(1, Math.round(o / 1000))} Ko` : `${(o / 1e6).toFixed(1).replace(".", ",")} Mo`);

export function DossierReel() {
  const id = useSearchParams().get("id") ?? "";
  const { donnees: d, erreur, remplacer } = useDonnees<DossierComplet>(/^\d+$/.test(id) ? `admin/dossiers/${id}` : null);
  if (!d)
    return (
      <CadreEspace titre="Super admin" menu={MENU} actif="Mentors">
        <Attente erreur={/^\d+$/.test(id) ? erreur : "Choisis un dossier dans la liste."} />
        <Bouton href="/admin/mentors" style="carre" className="self-start px-[14px] py-[11px]">{"←  Retour aux dossiers"}</Bouton>
      </CadreEspace>
    );
  const infos = [
    { nom: "Nationalité", valeur: d.nationalite },
    { nom: "Au Maroc depuis", valeur: d.au_maroc_depuis === 2018 ? "Avant 2019" : String(d.au_maroc_depuis) },
    { nom: "Formation", valeur: d.formation },
    { nom: "Langues parlées", valeur: d.langues.join(", ") },
    { nom: "Jours disponibles", valeur: d.disponibilites.map((x) => JOURS[x.jour - 1]).join(" ") },
    { nom: "Horaires", valeur: d.disponibilites[0] ? `${d.disponibilites[0].de}–${d.disponibilites[0].a}` : "" },
    { nom: "Adresse e-mail", valeur: d.email },
  ];
  return (
    <CadreEspace titre="Super admin" menu={MENU} actif="Mentors">
      <Bouton href="/admin/mentors" style="carre" className="self-start px-[14px] py-[11px]">{"←  Retour aux dossiers"}</Bouton>
      <header className="flex items-center gap-4">
        <Avatar nom={d.prenom} photo={d.photo ?? undefined} taille={76} />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <h1 className="titre text-[30px]/[33px] break-words lg:text-[46px]/[49px]">{`${d.prenom} ${d.nom}`}</h1>
          <p className="text-[14px]/[20px] font-medium text-doux">{`Dossier reçu le ${dateServeur(d.envoye_le)}`}</p>
          <Etiquette ton={STATUTS[d.statut].ton}>{STATUTS[d.statut].nom}</Etiquette>
        </div>
      </header>
      <div className="grid gap-3 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-3">
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Informations</h2>
            <dl className="flex flex-col">
              {infos.map((i) => (
                <div key={i.nom} className="flex flex-col gap-px border-t border-ligne py-[11px] first:border-t-0 first:pt-0 last:pb-0 lg:flex-row lg:gap-4">
                  <dt className="text-[14px]/[20px] text-doux lg:w-[180px] lg:shrink-0">{i.nom}</dt>
                  <dd className="min-w-0 text-[15px]/[20px] font-semibold break-words">{i.valeur}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Description</h2>
            <p className="text-[15px]/[23px] break-words whitespace-pre-line">{d.description}</p>
          </section>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Diplômes scannés</h2>
            {d.diplomes.length === 0 && <p className="text-[15px]/[22px] text-doux">Aucun diplôme envoyé.</p>}
            <ul className="flex flex-col">
              {d.diplomes.map((x) => (
                <li key={x.id} className="flex items-center gap-3 border-t border-ligne py-3 first:border-t-0 first:pt-0 last:pb-0">
                  <Icone nom="document" className="text-corail" />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="text-[15px]/[20px] font-semibold break-words">{x.nom}</span>
                    <span className="text-[13px]/[18px] text-doux">{taille(x.taille)}</span>
                  </span>
                  <a href={`/api/admin/diplomes/${x.id}`} download className="rounded-[10px] border border-ligne bg-white px-[15px] py-[10px] text-[14px]/[19px] font-semibold hover:bg-rose">Télécharger</a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        {d.statut === "a_valider" ? (
          <DecisionDossier
            prenom={d.prenom}
            email={d.email}
            envoyer={async (decision, motif) => {
              remplacer(await appeler<DossierComplet>(`admin/dossiers/${d.id}/decision`, { decision, motif }));
            }}
          />
        ) : (
          <section className="flex flex-col gap-2 rounded-[16px] bg-rose p-[17px]">
            <h2 className={TITRE_CARTE}>{d.statut === "valide" ? `${d.prenom} est mentor` : "Dossier refusé"}</h2>
            <p className="text-[15px]/[22px] break-words">{d.statut === "valide" ? "Son espace mentor est ouvert." : `Motif : ${d.motif_refus}`}</p>
          </section>
        )}
      </div>
    </CadreEspace>
  );
}
