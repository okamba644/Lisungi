"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { appeler, dateServeur, type Seance } from "@/lib/serveur";
import { CHAMP } from "./Acces";
import { annoncer } from "./Annonce";
import { Avatar, CARTE, TITRE_CARTE } from "./Espace";
import { CadreAdmin } from "./AdminReel";
import { Icone } from "./Icones";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette } from "./ui";

const STATUTS = {
  demandee: { nom: "En attente", ton: "sable" },
  confirmee: { nom: "Confirmée", ton: "plein" },
  terminee: { nom: "Terminée", ton: "rose" },
  refusee: { nom: "Refusée", ton: "contour" },
  annulee: { nom: "Annulée", ton: "contour" },
} as const;

/** « mardi 12 janvier 2027 » et « 18:00–19:00 » */
const jour = (d: string) => new Date(d.replace(" ", "T")).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const heures = (s: Seance) => `${s.debut.slice(11, 16)}–${s.fin.slice(11, 16)}`;
const lieu = (s: Seance) => (s.format === "en_ligne" ? "En ligne" : ["En présentiel", s.ville, s.lieu].filter(Boolean).join(", "));
const montant = (s: Seance) => (s.prix ? `${s.prix} DH` : "Gratuit");

function Ligne({ s, vu, remplacer }: { s: Seance; vu: "etudiant" | "mentor"; remplacer: (s: Seance[]) => void }) {
  const router = useRouter();
  const [annule, setAnnule] = useState(false);
  const [visio, setVisio] = useState<string>();
  const [motif, setMotif] = useState("");
  const [occupe, setOccupe] = useState(false);
  const autre = vu === "mentor" ? { nom: s.etudiant, photo: s.etudiant_photo } : { nom: s.mentor, photo: s.mentor_photo };
  const agir = async (chemin: string, corps: object, mot: string) => {
    setOccupe(true);
    try {
      const l = await appeler<Seance[]>(`seances/${s.id}/${chemin}`, corps);
      remplacer(l);
      annoncer(mot);
      // Séance acceptée : on passe directement à la conversation avec l’étudiant.
      const c = l.find((x) => x.id === s.id)?.conversation;
      if (chemin === "reponse" && c && (corps as { decision: string }).decision === "accepter") router.push(`/espace-mentor/messages?c=${c}`);
      setVisio(undefined);
    } catch (e) {
      annoncer((e as Error).message);
    }
    setOccupe(false);
    setAnnule(false);
  };
  return (
    <li className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Avatar nom={autre.nom} photo={autre.photo ?? undefined} />
          <div className="flex min-w-0 flex-col gap-[2px]">
            <p className="text-[16px]/[22px] font-bold break-words">{`${autre.nom} · ${s.intitule}`}</p>
            <p className="text-[15px]/[21px] font-semibold first-letter:uppercase">{`${jour(s.debut)}, ${heures(s)}`}</p>
            <p className="text-[13px]/[18px] break-words text-doux">{`${lieu(s)} · ${montant(s)}`}</p>
            {s.message && <p className="text-[14px]/[20px] break-words whitespace-pre-line text-doux">{`« ${s.message} »`}</p>}
            {s.motif && <p className="text-[14px]/[20px] break-words text-doux">{`Raison : ${s.motif}`}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <Etiquette ton={STATUTS[s.statut].ton}>{STATUTS[s.statut].nom}</Etiquette>
          <Bouton href={vu === "mentor" ? `/espace-mentor/messages?etudiant=${s.etudiant_id}` : `/espace-etudiant/messages?mentor=${s.mentor_slug}`} style="contour" className="px-4 py-[11px]"><Icone nom="message" />Écrire</Bouton>
          {vu === "mentor" && s.statut === "demandee" && (
            <>
              <Bouton style="contour" disabled={occupe} onClick={() => void agir("reponse", { decision: "refuser" }, "Demande refusée.")} className="px-4 py-[11px]">Refuser</Bouton>
              <Bouton disabled={occupe} onClick={() => void agir("reponse", { decision: "accepter" }, "Séance confirmée.")} className="px-4 py-[11px]">Accepter</Bouton>
            </>
          )}
          {(s.statut === "confirmee" || (s.statut === "demandee" && vu === "etudiant")) && !annule && <Bouton style="contour" onClick={() => setAnnule(true)} className="px-4 py-[11px]">Annuler</Bouton>}
        </div>
      </div>
 {s.statut === "confirmee" && s.format === "en_ligne" && (
        <div className="flex flex-col gap-3 rounded-[14px] bg-page p-4">
          {s.visio && visio === undefined ? (
            <div className="flex flex-wrap items-center gap-2">
              <a href={s.visio} target="_blank" rel="noopener noreferrer" className="rounded-full bg-corail px-5 py-[12px] text-[15px]/[20px] font-semibold text-white hover:bg-brique">Rejoindre la visio</a>
              <span translate="no" className="text-[13px]/[18px] text-doux">{new URL(s.visio).host}</span>
              {vu === "mentor" && <Bouton style="contour" onClick={() => setVisio(s.visio ?? "")} className="px-4 py-[11px]">Changer le lien</Bouton>}
            </div>
          ) : vu === "etudiant" ? (
            <p className="text-[14px]/[20px] text-doux">Ton mentor ajoutera ici le lien de la visio.</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); void agir("visio", { lien: visio ?? "" }, visio?.trim() ? "Lien ajouté, l’étudiant est prévenu." : "Lien retiré."); }} className="flex flex-col gap-2">
              <label className="flex flex-col gap-[6px] text-[14px]/[19px] font-semibold">
                Lien de la visio
                <input value={visio ?? ""} maxLength={500} inputMode="url" onChange={(e) => setVisio(e.target.value)} placeholder="https://meet.google.com/abc-defg-hij" className={CHAMP} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <Bouton type="submit" disabled={occupe || (!s.visio && !visio?.trim())} className="px-4 py-[11px] disabled:opacity-50">Enregistrer le lien</Bouton>
                {s.visio && <Bouton style="contour" onClick={() => setVisio(undefined)} className="px-4 py-[11px]">Annuler</Bouton>}
                <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer" className="px-1 text-[14px]/[19px] font-semibold text-brique underline underline-offset-2">Créer un lien Google Meet</a>
              </div>
            </form>
          )}
        </div>
      )}
      {annule && (
        <div className="flex flex-col gap-3 rounded-[14px] bg-sable p-4">
          <label className="flex flex-col gap-[6px] text-[14px]/[19px] font-semibold">
            Raison (facultatif)
            <input value={motif} maxLength={500} onChange={(e) => setMotif(e.target.value)} className={CHAMP} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Bouton style="contour" onClick={() => setAnnule(false)} className="px-4 py-[11px]">Garder la séance</Bouton>
            <Bouton disabled={occupe} onClick={() => void agir("annuler", { motif }, "Séance annulée.")} className="px-4 py-[11px]">Oui, annuler</Bouton>
          </div>
        </div>
      )}
    </li>
  );
}

/** Les séances de la personne connectée. */
export function MesSeances({ vu }: { vu: "etudiant" | "mentor" }) {
  const { donnees, erreur, remplacer } = useDonnees<Seance[]>("seances");
  if (!donnees) return <section className={CARTE}><h2 className={TITRE_CARTE}>Mes séances</h2><Attente erreur={erreur} /></section>;
  const attente = donnees.filter((s) => s.statut === "demandee").reverse();
  const venir = donnees.filter((s) => s.statut === "confirmee").reverse();
  const passees = donnees.filter((s) => !["demandee", "confirmee"].includes(s.statut));
  const groupes = [
    { nom: vu === "mentor" ? "Demandes à traiter" : "Demandes envoyées", liste: attente, vide: vu === "mentor" ? "Aucune demande pour l’instant." : "Tu n’as aucune demande en attente." },
    { nom: "Séances à venir", liste: venir, vide: "Aucune séance confirmée pour l’instant." },
    ...(passees.length ? [{ nom: "Historique", liste: passees, vide: "" }] : []),
  ];
  return groupes.map((g) => (
    <section key={g.nom} className={CARTE}>
      <h2 className={TITRE_CARTE}>{g.nom}</h2>
      {g.liste.length ? <ul className="flex flex-col">{g.liste.map((s) => <Ligne key={s.id} s={s} vu={vu} remplacer={remplacer} />)}</ul> : <p className="text-[15px]/[22px] text-doux">{g.vide}</p>}
    </section>
  ));
}

const simplifier = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Super admin : qui a pris cours, avec quel mentor, quel jour et à quelle heure. */
export function SeancesAdmin() {
  const { donnees, erreur } = useDonnees<Seance[]>("admin/seances");
  const [q, setQ] = useState("");
  const [statut, setStatut] = useState("");
  const vues = donnees?.filter((s) => (!statut || s.statut === statut) && simplifier([s.etudiant, s.mentor, s.intitule, jour(s.debut)].join(" ")).includes(simplifier(q.trim()))) ?? [];
  return (
    <CadreAdmin actif="Séances">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Les séances.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Qui a pris cours, avec quel mentor, quel jour et à quelle heure.</p>
      </header>
      {!donnees ? <Attente erreur={erreur} /> : (
        <>
          <div className="grid gap-2 lg:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-[10px] rounded-[12px] border border-ligne bg-white px-[14px] py-[13px] focus-within:outline-2 focus-within:outline-corail">
              <Icone nom="recherche" className="text-corail" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Étudiant, mentor, cours ou jour" aria-label="Chercher une séance" className="w-full min-w-0 bg-transparent text-[16px]/[22px] outline-none placeholder:text-doux" />
            </label>
            <select value={statut} onChange={(e) => setStatut(e.target.value)} aria-label="Statut" className={CHAMP.replace("h-[47px]", "h-[50px]")}>
              <option value="">Tous les statuts</option>
              {Object.entries(STATUTS).map(([cle, s]) => <option key={cle} value={cle}>{s.nom}</option>)}
            </select>
          </div>
          <section className={CARTE}>
            <h2 aria-live="polite" className={TITRE_CARTE}>{`${vues.length} ${vues.length > 1 ? "séances" : "séance"}`}</h2>
            {vues.length === 0 && <p className="text-[15px]/[22px] text-doux">{donnees.length ? "Aucune séance ne correspond." : "Personne n’a encore réservé de séance."}</p>}
            <ul className="flex flex-col">
              {vues.map((s) => (
                <li key={s.id} className="grid gap-2 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:grid-cols-[1.1fr_1.1fr_1.3fr_auto] lg:items-center lg:gap-4">
                  {[{ role: "Étudiant", nom: s.etudiant, photo: s.etudiant_photo }, { role: "Mentor", nom: s.mentor, photo: s.mentor_photo }].map((p) => (
                    <div key={p.role} className="flex min-w-0 items-center gap-[10px]">
                      <Avatar nom={p.nom} photo={p.photo ?? undefined} taille={38} />
                      <div className="flex min-w-0 flex-col">
                        <span className="text-[12px]/[16px] font-semibold text-doux">{p.role}</span>
                        <span className="text-[15px]/[20px] font-bold break-words">{p.nom}</span>
                      </div>
                    </div>
                  ))}
                  <div className="flex min-w-0 flex-col gap-px">
                    <span className="text-[15px]/[20px] font-bold first-letter:uppercase">{jour(s.debut)}</span>
                    <span className="text-[15px]/[20px] font-semibold text-brique">{heures(s)}</span>
                    <span className="text-[13px]/[18px] break-words text-doux">{`${s.intitule} · ${lieu(s)} · ${montant(s)}`}</span>
                    <span className="text-[13px]/[18px] text-doux">{`Demandée le ${dateServeur(s.demandee_le)}`}</span>
                  </div>
                  <Etiquette ton={STATUTS[s.statut].ton}>{STATUTS[s.statut].nom}</Etiquette>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </CadreAdmin>
  );
}
