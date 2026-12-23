"use client";

import { useState, type FormEvent } from "react";
import { DEMANDES } from "@/lib/demo-espaces";
import { CHAMP } from "./Acces";
import { annoncer } from "./Annonce";
import { Avatar, CARTE, TITRE_CARTE } from "./Espace";
import { Bouton, Etiquette, classesEtiquette } from "./ui";

/** Accueil du mentor : le nombre de demandes suit ce qu’il accepte ou refuse. */
export function DemandesMentor() {
  const [reponses, setReponses] = useState<Record<string, "Acceptée" | "Refusée">>({});
  const attente = DEMANDES.filter((d) => !reponses[d.nom]).length;
  const repondre = (nom: string, reponse: "Acceptée" | "Refusée") => {
    setReponses({ ...reponses, [nom]: reponse });
    annoncer(`Demande de ${nom} ${reponse.toLowerCase()}.`);
  };
  const seances = 1 + Object.values(reponses).filter((r) => r === "Acceptée").length;
  const indicateurs = [
    { n: attente, nom: attente > 1 ? "Demandes en attente" : "Demande en attente" },
    { n: 2, nom: "Messages non lus" },
    { n: seances, nom: seances > 1 ? "Séances à venir" : "Séance à venir" },
  ];
  return (
    <>
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">TON ESPACE MENTOR</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Bonjour, Grâce Caleb !</h1>
        <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">
          {["Tu as répondu à tout le monde.", "Un étudiant attend ta réponse.", "Deux étudiants attendent ta réponse."][attente]}
        </p>
        <Bouton href="/espace-mentor/proposer" className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">Créer une offre</Bouton>
      </section>

      <ul className="grid gap-2 lg:grid-cols-3">
        {indicateurs.map((i) => (
          <li key={i.nom} className="flex items-center gap-2 rounded-[12px] border border-ligne bg-white p-3">
            <span key={i.n} className="entree text-[21px]/[28px] font-bold">{i.n}</span>
            <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
          </li>
        ))}
      </ul>

      <section id="demandes" className={CARTE}>
        <h2 className={TITRE_CARTE}>Demandes de séance</h2>
        <ul className="flex flex-col">
          {DEMANDES.map((d) => (
            <li key={d.nom} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
              <div className="flex flex-1 gap-3">
                <Avatar nom={d.nom} />
                <div className="flex flex-col gap-[2px]">
                  <p className="text-[16px]/[22px] font-bold">{`${d.nom} · ${d.sujet}`}</p>
                  <p className="text-[13px]/[18px] font-semibold text-doux">{`${d.quand} · ${d.prix} DH`}</p>
                  <p className="text-[14px]/[19px] text-doux">{`« ${d.mot} »`}</p>
                </div>
              </div>
              {reponses[d.nom] ? (
                <Etiquette ton={reponses[d.nom] === "Acceptée" ? "rose" : "contour"}>{reponses[d.nom]}</Etiquette>
              ) : (
                <div className="flex gap-2">
                  <Bouton style="contour" onClick={() => repondre(d.nom, "Refusée")} className="px-4 py-[11px] max-lg:flex-1 max-lg:justify-center">Refuser</Bouton>
                  <Bouton onClick={() => repondre(d.nom, "Acceptée")} className="px-4 py-[11px] max-lg:flex-1 max-lg:justify-center">Accepter</Bouton>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

type Jour = { date: string; heures: { h: string; pris?: string }[] };
const DEPART: Jour[] = [
  { date: "2027-01-12", heures: [{ h: "18:00", pris: "Naomie" }, { h: "19:30" }] },
  { date: "2027-01-14", heures: [{ h: "18:00" }, { h: "19:30" }] },
];
const court = (date: string) => {
  const t = new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  return t[0].toUpperCase() + t.slice(1);
};

/** Créneaux du mentor, avec ajout d’un nouveau créneau. */
export function CreneauxMentor() {
  const [jours, setJours] = useState(DEPART);
  const [ajout, setAjout] = useState(false);
  const ajouter = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const date = String(f.get("date"));
    const h = String(f.get("heure"));
    const jour = jours.find((j) => j.date === date);
    if (jour?.heures.some((x) => x.h === h)) return annoncer("Ce créneau existe déjà.");
    const suite = jour ? jours.map((j) => (j === jour ? { ...j, heures: [...j.heures, { h }].sort((a, b) => a.h.localeCompare(b.h)) } : j)) : [...jours, { date, heures: [{ h }] }];
    setJours(suite.sort((a, b) => a.date.localeCompare(b.date)));
    setAjout(false);
    annoncer("Créneau ajouté.");
  };
  return (
    <section id="creneaux" className={CARTE}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={TITRE_CARTE}>Mes créneaux</h2>
        <Bouton style="carre" onClick={() => setAjout(!ajout)} className="px-[15px] py-[11px]">{ajout ? "Fermer" : "Ajouter"}</Bouton>
      </div>
      {ajout && (
        <form onSubmit={ajouter} className="entree grid grid-cols-2 items-end gap-3 rounded-[14px] bg-sable p-[14px] lg:grid-cols-[1fr_1fr_auto]">
          <label className="flex min-w-0 flex-col gap-[6px] text-[14px]/[19px] font-semibold">
            Jour
            <input type="date" name="date" required className={CHAMP} />
          </label>
          <label className="flex min-w-0 flex-col gap-[6px] text-[14px]/[19px] font-semibold">
            Heure
            <input type="time" name="heure" required className={CHAMP} />
          </label>
          <Bouton type="submit" className="justify-center px-6 py-[14px] max-lg:col-span-2">Ajouter ce créneau</Bouton>
        </form>
      )}
      <dl className="flex flex-col gap-3">
        {jours.map((j) => (
          <div key={j.date} className="flex items-center gap-3">
            <dt className="w-[100px] shrink-0 text-[14px]/[19px] font-semibold">{court(j.date)}</dt>
            <dd className="flex flex-wrap gap-[7px]">
              {j.heures.map((x) => (
                <span key={x.h} className={classesEtiquette(x.pris ? "plein" : "rose")}>{`${x.h} · ${x.pris ?? "Libre"}`}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
