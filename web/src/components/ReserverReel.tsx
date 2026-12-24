"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { dateCourte } from "@/lib/format";
import { DUREES, prix, type Fiche, type OffreReelle } from "@/lib/mentors-reels";
import { appeler } from "@/lib/serveur";
import { CHAMP } from "./Acces";
import { annoncer } from "./Annonce";
import { useSession } from "./Session";
import { Attente, useDonnees } from "./donnees";
import { Bouton, classesEtiquette } from "./ui";

const ETAPE = "text-[15px]/[20px] font-bold";

/** L’étudiant choisit un cours, un jour et une heure, puis envoie sa demande au mentor. */
export function ReserverReel({ f }: { f: Fiche }) {
  const { compte } = useSession();
  const voulue = Number(useSearchParams().get("offre"));
  const [id, setId] = useState((f.offres.find((o) => o.id === voulue) ?? f.offres[0])?.id);
  const offre = f.offres.find((o) => o.id === id);
  return (
    <aside id="reserver" className="flex min-w-0 scroll-mt-4 flex-col gap-[14px] rounded-[18px] border border-ligne bg-white p-[18px] lg:w-[400px] lg:shrink-0 lg:p-6">
      <h2 className="titre text-[25px]/[30px] lg:text-[29px]/[34px]">Réserver une séance</h2>
      {!offre || !f.disponibilites.length ? (
        <p className="text-[15px]/[22px] text-doux">{`${f.prenom} n’a pas encore ouvert ses réservations.`}</p>
      ) : (
        <>
          {f.offres.length > 1 && (
            <label className="flex flex-col gap-[6px]">
              <span className={ETAPE}>Quel cours ?</span>
              <select value={id} onChange={(e) => setId(Number(e.target.value))} className={CHAMP}>
                {f.offres.map((o) => <option key={o.id} value={o.id}>{o.intitule}</option>)}
              </select>
            </label>
          )}
          <p className="titre text-[23px]/[29px] break-words">{f.offres.length > 1 ? prix(offre.tarif) : `${offre.intitule} · ${prix(offre.tarif)}`}</p>
          {compte?.role === "etudiant" ? <Choix key={id} o={offre} /> : compte ? (
            <p className="rounded-[12px] bg-sable p-3 text-[14px]/[20px] font-medium">Seul un étudiant peut réserver une séance.</p>
          ) : (
            <>
              <p className="text-[15px]/[22px] text-doux">Connecte-toi avec ton compte étudiant pour voir les heures libres.</p>
              <Bouton href="/connexion" className="justify-center px-4 py-[14px]">Me connecter</Bouton>
              <Bouton href="/inscription" style="contour" className="justify-center px-4 py-[14px]">Créer un compte</Bouton>
            </>
          )}
        </>
      )}
    </aside>
  );
}

function Choix({ o }: { o: OffreReelle }) {
  const router = useRouter();
  const { donnees: jours, erreur: souci, remplacer } = useDonnees<{ date: string; heures: string[] }[]>(`offres/${o.id}/creneaux`);
  const [date, setDate] = useState("");
  const [heure, setHeure] = useState("");
  const [format, setFormat] = useState("en_ligne");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  if (!jours) return <Attente erreur={souci} />;
  if (!jours.length) return <p className="text-[15px]/[22px] text-doux">Toutes les heures des quatre prochaines semaines sont prises.</p>;
  const jour = jours.find((j) => j.date === date) ?? jours[0];
  const envoyer = async () => {
    setErreur("");
    setOccupe(true);
    try {
      await appeler("seances", { offre: o.id, debut: `${jour.date} ${heure}`, format, message });
      annoncer("Ta demande est envoyée.");
      router.push("/tableau-de-bord");
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
      setHeure("");
      appeler<typeof jours>(`offres/${o.id}/creneaux`).then(remplacer).catch(() => {});
    }
  };
  return (
    <>
      <h3 className={ETAPE}>1. Choisis un jour</h3>
      <div className="flex flex-wrap gap-[7px]">
        {jours.map((j) => (
          <button key={j.date} type="button" aria-pressed={j === jour} onClick={() => { setDate(j.date); setHeure(""); }} className={classesEtiquette(j === jour ? "plein" : "rose", "px-[12px] py-[9px]")}>{dateCourte(j.date)}</button>
        ))}
      </div>
      <h3 className={ETAPE}>2. Choisis une heure</h3>
      <div className="flex flex-wrap gap-[7px]">
        {jour.heures.map((h) => (
          <button key={h} type="button" aria-pressed={h === heure} onClick={() => setHeure(h)} className={classesEtiquette(h === heure ? "plein" : "rose", "px-[12px] py-[9px]")}>{h}</button>
        ))}
      </div>
      <p className="text-[13px]/[18px] text-doux">Heure du Maroc.</p>
      {o.format === "les_deux" && (
        <label className="flex flex-col gap-[6px]">
          <span className={ETAPE}>En ligne ou en présentiel ?</span>
          <select value={format} onChange={(e) => setFormat(e.target.value)} className={CHAMP}>
            <option value="en_ligne">En ligne</option>
            <option value="presentiel">{`En présentiel, ${o.ville}`}</option>
          </select>
        </label>
      )}
      <label className="flex flex-col gap-[6px]">
        <span className={ETAPE}>Un mot pour ton mentor (facultatif)</span>
        <textarea value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} placeholder="Ce que tu veux travailler" className={`${CHAMP.replace("h-[47px]", "h-[84px]")} resize-none py-3`} />
      </label>
      <p className="flex justify-between gap-2 rounded-[10px] bg-page px-3 py-[11px]">
        <span className="text-[14px]/[20px] font-medium">{`Total · ${DUREES[o.duree as keyof typeof DUREES]}`}</span>
        <span className="text-[15px]/[20px] font-bold">{o.tarif ? `${Math.round((o.tarif * o.duree) / 60)} DH` : "Gratuit"}</span>
      </p>
      {erreur && <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p>}
      <Bouton onClick={() => void envoyer()} disabled={!heure || occupe} className="justify-center px-4 py-[14px] disabled:opacity-50">{heure ? "Envoyer ma demande" : "Choisis une heure"}</Bouton>
      <p className="text-[13px]/[18px] text-doux">Tu ne paies rien maintenant. Le mentor accepte ou refuse, et tu es prévenu.</p>
    </>
  );
}
