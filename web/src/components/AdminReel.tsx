"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { appeler, dateServeur, type CompteServeur, type DossierComplet, type DossierResume, type EtudiantResume, type Statut } from "@/lib/serveur";
import { annoncer } from "./Annonce";
import { DecisionDossier } from "./DecisionDossier";
import { Avatar, CARTE, CadreEspace, TITRE_CARTE } from "./Espace";
import { JOURS } from "./FormulaireOffre";
import { Graphiques } from "./Graphiques";
import { Icone } from "./Icones";
import { useSession } from "./Session";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette } from "./ui";

/** Cadre des pages du super admin, avec le nombre de messages à traiter. */
export function CadreAdmin({ actif, children }: { actif: string; children: ReactNode }) {
  const { compte } = useSession();
  const menu = [
    { href: "/admin", nom: "Résumé" },
    { href: "/admin/etudiants", nom: "Étudiants" },
    { href: "/admin/mentors", nom: "Mentors" },
    { href: "/admin/seances", nom: "Séances" },
    { href: "/admin/messages", nom: "Messages", compte: compte?.messages },
  ];
  return <CadreEspace titre="Super admin" menu={menu} actif={actif}>{children}</CadreEspace>;
}
const STATUTS: Record<Statut, { nom: string; ton: "sable" | "rose" | "contour" }> = {
  a_valider: { nom: "À valider", ton: "sable" },
  valide: { nom: "Validé", ton: "rose" },
  refuse: { nom: "Refusé", ton: "contour" },
};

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
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <Etiquette ton={d.actif ? STATUTS[d.statut].ton : "sable"}>{d.actif ? STATUTS[d.statut].nom : "Bloqué"}</Etiquette>
            {d.statut !== "a_valider" && <Bouton href={`/admin/compte?id=${d.compte}`} style="contour" className="px-4 py-[11px]">Modifier</Bouton>}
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
    <CadreAdmin actif="Résumé">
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
          {[{ n: r.etudiants, nom: "Étudiants", lien: "/admin/etudiants" }, { n: r.mentors, nom: "Mentors validés", lien: "/admin/mentors?voir=traites" }, { n: r.a_valider, nom: "Dossiers à traiter", lien: "/admin/mentors" }, { n: r.seances, nom: "Séances", lien: "/admin/seances" }].map((i) => (
            <li key={i.nom} className={`relative flex flex-col gap-1 rounded-[14px] border border-ligne bg-white p-[14px] ${i.lien ? "hover:border-saumon hover:bg-page" : ""}`}>
              <span className="text-[13px]/[18px] font-semibold text-doux">{i.lien ? <Link href={i.lien} className="after:absolute after:inset-0">{i.nom}</Link> : i.nom}</span>
              <span className="titre text-[32px]/[36px]">{i.n}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Attente erreur={erreur} />
      )}
      <Graphiques />
      {dossiers && (
        <section className={CARTE}>
          <h2 className={TITRE_CARTE}>Mentors à valider</h2>
          <ListeDossiers dossiers={dossiers.filter((d) => d.statut === "a_valider")} vide="Les nouveaux dossiers arriveront ici." />
        </section>
      )}
    </CadreAdmin>
  );
}

type MessageContact = { id: number; nom: string; email: string; sujet: string | null; texte: string; traite: number; le: string };

/** Ce que les gens écrivent depuis la page Contact. */
export function MessagesReel() {
  const { donnees, erreur, remplacer } = useDonnees<MessageContact[]>("admin/messages");
  const { changer } = useSession();
  const [sur, setSur] = useState(0);
  const agir = async (chemin: string, corps: object, mot: string) => {
    try {
      remplacer(await appeler<MessageContact[]>(`admin/messages/${chemin}`, corps));
      annoncer(mot);
      changer((await appeler<{ compte: CompteServeur | null }>("moi")).compte);
    } catch (e) {
      annoncer((e as Error).message);
    }
    setSur(0);
  };
  return (
    <CadreAdmin actif="Messages">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Messages reçus.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Tout ce qui est envoyé depuis la page Contact.</p>
      </header>
      {!donnees ? <Attente erreur={erreur} /> : (
        <section className={CARTE}>
          {donnees.length === 0 && <p className="text-[15px]/[22px] text-doux">Aucun message pour l’instant.</p>}
          <ul className="flex flex-col">
            {donnees.map((m) => (
              <li key={m.id} className="flex flex-col gap-3 border-t border-ligne py-4 first:border-t-0 first:pt-1 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[16px]/[22px] font-bold break-words">{m.nom}</p>
                  {m.sujet && <Etiquette ton={m.traite ? "contour" : "sable"}>{m.sujet}</Etiquette>}
                  {m.traite ? <Etiquette>Traité</Etiquette> : null}
                </div>
                <p translate="no" className="text-[15px]/[23px] break-words whitespace-pre-line">{m.texte}</p>
                <p className="text-[13px]/[18px] break-all text-doux">{`${m.email} · ${dateServeur(m.le)}`}</p>
                <div className="flex flex-wrap gap-2">
                  <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Lisungi : ${m.sujet ?? "ton message"}`)}`} className="rounded-full bg-corail px-4 py-[11px] text-[14px]/[19px] font-semibold text-white hover:bg-brique">Répondre</a>
                  <Bouton style="contour" onClick={() => void agir(String(m.id), { traite: !m.traite }, m.traite ? "Message à traiter." : "Message traité.")} className="px-4 py-[11px]">{m.traite ? "Remettre à traiter" : "Marquer comme traité"}</Bouton>
                  <Bouton style={sur === m.id ? "plein" : "contour"} onClick={() => (sur === m.id ? void agir(`${m.id}/supprimer`, {}, "Message supprimé.") : setSur(m.id))} className="px-4 py-[11px]">{sur === m.id ? "Oui, supprimer" : "Supprimer"}</Bouton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </CadreAdmin>
  );
}

export function DossiersReel() {
  const traites = useSearchParams().get("voir") === "traites";
  const { donnees, erreur } = useDonnees<DossierResume[]>("admin/dossiers");
  const attente = donnees?.filter((d) => d.statut === "a_valider") ?? [];
  const finis = donnees?.filter((d) => d.statut !== "a_valider") ?? [];
  const onglets = [
    { nom: "À traiter", lien: "/admin/mentors", n: attente.length, actif: !traites },
    { nom: "Déjà traités", lien: "/admin/mentors?voir=traites", n: finis.length, actif: traites },
  ];
  return (
    <CadreAdmin actif="Mentors">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Dossiers des mentors.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Chaque personne qui s’inscrit comme mentor arrive ici. Son espace s’ouvre quand tu valides.</p>
        <Bouton href="/admin/compte?role=mentor" className="mt-1 self-start px-5 py-[13px]">Ajouter un mentor</Bouton>
      </header>
      {donnees ? (
        <>
          <nav aria-label="Dossiers" className="flex w-fit gap-1 rounded-full bg-rose p-1">
            {onglets.map((o) => (
              <Link key={o.nom} href={o.lien} scroll={false} aria-current={o.actif ? "page" : undefined} className={`rounded-full px-[16px] py-[10px] text-[14px]/[19px] font-semibold ${o.actif ? "bg-white" : "text-doux hover:text-prune"}`}>
                {`${o.nom} (${o.n})`}
              </Link>
            ))}
          </nav>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>{traites ? "Dossiers déjà traités" : "Dossiers à traiter"}</h2>
            <ListeDossiers dossiers={traites ? finis : attente} vide={traites ? "Tu n’as encore traité aucun dossier." : "Tu es à jour : aucun dossier en attente."} />
          </section>
        </>
      ) : (
        <Attente erreur={erreur} />
      )}
    </CadreAdmin>
  );
}

const simplifier = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function EtudiantsReel() {
  const { donnees, erreur } = useDonnees<EtudiantResume[]>("admin/etudiants");
  const [q, setQ] = useState("");
  const cherche = simplifier(q.trim());
  const vus = donnees?.filter((e) => simplifier([e.prenom, e.nom, e.email, e.nationalite, e.filiere, e.ville].join(" ")).includes(cherche)) ?? [];
  return (
    <CadreAdmin actif="Étudiants">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Les étudiants.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Toutes les personnes inscrites comme étudiant, les plus récentes en premier.</p>
        <Bouton href="/admin/compte?role=etudiant" className="mt-1 self-start px-5 py-[13px]">Ajouter un étudiant</Bouton>
      </header>
      {donnees ? (
        <>
          <label className="flex items-center gap-[10px] rounded-[12px] border border-ligne bg-white px-[14px] py-[13px] focus-within:outline-2 focus-within:outline-corail">
            <Icone nom="recherche" className="text-corail" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, e-mail, pays, filière ou ville" aria-label="Chercher un étudiant" className="w-full bg-transparent text-[16px]/[22px] outline-none placeholder:text-doux" />
          </label>
          <section className={CARTE}>
            <h2 aria-live="polite" className={TITRE_CARTE}>{`${vus.length} ${vus.length > 1 ? "étudiants" : "étudiant"}`}</h2>
            {vus.length === 0 && <p className="text-[15px]/[22px] text-doux">{donnees.length ? "Personne ne correspond à ta recherche." : "Aucun étudiant inscrit pour l’instant."}</p>}
            <ul className="flex flex-col">
              {vus.map((e) => {
                const nom = `${e.prenom} ${e.nom}`.trim();
                return (
                  <li key={e.id} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar photo={e.photo ?? undefined} nom={nom || e.email.toUpperCase()} />
                      <div className="flex min-w-0 flex-col gap-px">
                        <p className="text-[16px]/[22px] font-bold break-words">{nom || "Pas encore de nom"}</p>
                        <p className="text-[14px]/[19px] break-all text-doux">{e.email}</p>
                        <p className="text-[13px]/[18px] font-medium text-doux">{`Inscrit le ${dateServeur(e.inscrit_le)}`}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-[6px] lg:max-w-[54%] lg:justify-end">
                      {e.profil_complet ? [e.nationalite, e.filiere, e.ville].filter(Boolean).map((x) => <span key={x} className="rounded-full bg-rose px-[10px] py-[6px] text-[12px]/[16px] font-semibold break-words text-brique">{x}</span>) : <Etiquette ton="sable">Profil pas terminé</Etiquette>}
                      {!e.actif && <Etiquette ton="sable">Bloqué</Etiquette>}
                      <Bouton href={`/admin/compte?id=${e.id}`} style="contour" className="px-4 py-[9px]">Modifier</Bouton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : (
        <Attente erreur={erreur} />
      )}
    </CadreAdmin>
  );
}

const taille = (o: number) => (o < 1e6 ? `${Math.max(1, Math.round(o / 1000))} Ko` : `${(o / 1e6).toFixed(1).replace(".", ",")} Mo`);

export function DossierReel() {
  const id = useSearchParams().get("id") ?? "";
  const { donnees: d, erreur, remplacer } = useDonnees<DossierComplet>(/^\d+$/.test(id) ? `admin/dossiers/${id}` : null);
  if (!d)
    return (
      <CadreAdmin actif="Mentors">
        <Attente erreur={/^\d+$/.test(id) ? erreur : "Choisis un dossier dans la liste."} />
        <Bouton href="/admin/mentors" style="carre" className="self-start px-[14px] py-[11px]">{"←  Retour aux dossiers"}</Bouton>
      </CadreAdmin>
    );
  const infos = [
    { nom: "Nationalité", valeur: d.nationalite },
    { nom: "Au Maroc depuis", valeur: String(d.au_maroc_depuis) },
    { nom: "Formation", valeur: d.formation },
    { nom: "Langues parlées", valeur: d.langues.join(", ") || "Pas encore choisies" },
    { nom: "Jours disponibles", valeur: d.disponibilites.map((x) => JOURS[x.jour - 1]).join(" ") },
    { nom: "Horaires", valeur: d.disponibilites[0] ? `${d.disponibilites[0].de}–${d.disponibilites[0].a}` : "" },
    { nom: "Adresse e-mail", valeur: d.email },
  ];
  return (
    <CadreAdmin actif="Mentors">
      <div className="flex flex-wrap gap-2">
        <Bouton href="/admin/mentors" style="carre" className="px-[14px] py-[11px]">{"←  Retour aux dossiers"}</Bouton>
        <Bouton href={`/admin/compte?id=${d.compte}`} style="carre" className="px-[14px] py-[11px]">Modifier ce mentor</Bouton>
      </div>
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
    </CadreAdmin>
  );
}
