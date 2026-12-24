"use client";

import type { CSSProperties } from "react";
import { appeler } from "@/lib/serveur";
import { CATEGORIES, FORMATS, heuresDe, joursDe, prix, profilPret, type Fiche, type OffreReelle } from "@/lib/mentors-reels";
import { annoncer } from "./Annonce";
import { Avatar, CARTE, CadreEspace, TITRE_CARTE, type LienEspace } from "./Espace";
import { Icone, Trajet } from "./Icones";
import { useSession } from "./Session";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette } from "./ui";
import { useState } from "react";

export const MENU_REEL: LienEspace[] = [
  { href: "/espace-mentor", nom: "Vue d’ensemble" },
  { href: "/espace-mentor/profil", nom: "Mon profil" },
  { href: "/espace-mentor/proposer", nom: "Créer une offre" },
];

/* Confettis : position (en %), taille, couleur, angle. Ils tombent une fois, puis restent en décor. */
const CONFETTIS = [
  [4, 12, 12, "bg-corail", 20], [15, 5, 9, "bg-saumon", 60], [27, 13, 7, "bg-sable", 10], [40, 5, 11, "bg-corail", 45], [52, 11, 8, "bg-saumon", 80], [63, 5, 10, "bg-sable", 30],
  [72, 14, 8, "bg-corail", 15], [82, 6, 12, "bg-sable", 70], [92, 12, 10, "bg-saumon", 35], [96, 40, 8, "bg-corail", 50], [66, 88, 9, "bg-saumon", 25], [80, 82, 11, "bg-corail", 65], [94, 74, 9, "bg-sable", 5], [52, 92, 7, "bg-sable", 40],
] as const;

function Bienvenue({ f }: { f: Fiche }) {
  const debut = !f.offres.length;
  const pret = profilPret(f);
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-prune px-[20px] py-9 text-white lg:px-9 lg:py-12">
      <div aria-hidden>
        {CONFETTIS.map(([x, y, t, couleur, angle], i) => (
          <span key={x} className="confetti absolute" style={{ left: `${x}%`, top: `${y}%`, "--rang": i } as CSSProperties}>
            <span className={`block ${couleur} ${i % 3 ? "rounded-[3px]" : "rounded-full"}`} style={{ width: t, height: i % 3 === 1 ? t * 1.8 : t, transform: `rotate(${angle}deg)` }} />
          </span>
        ))}
      </div>
      <div className="relative flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:gap-7">
        <span className="entree rounded-full border-4 border-saumon"><Avatar photo={f.photo ?? undefined} nom={f.prenom} taille={112} /></span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          <Etiquette ton="sable" taille="px-[10px] py-[5px]">{debut ? "MENTOR LISUNGI" : "TON ESPACE MENTOR"}</Etiquette>
          <h1 className="entree titre max-w-full text-[38px]/[41px] break-words lg:text-[56px]/[58px]">
            {debut ? `Bienvenue dans l’équipe, ${f.prenom} ! ` : `Content de te voir, ${f.prenom} ! `}
            <span aria-hidden className="saluer inline-block">👋</span>
          </h1>
          <p className="max-w-[52ch] text-[16px]/[24px] text-white/85 lg:text-[18px]/[27px]">
            {debut ? "Ton expérience va changer l’arrivée de quelqu’un au Maroc. Il ne reste que quelques minutes de préparation avant ton premier étudiant." : "Tes cours sont en ligne. Les étudiants peuvent te trouver dans l’annuaire."}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Bouton href={pret ? "/espace-mentor/proposer" : "/espace-mentor/profil"} className="px-6 py-[15px]">{pret ? (debut ? "Créer ma première offre" : "Créer une autre offre") : "Compléter mon profil"}</Bouton>
            <Bouton href={`/mentors/profil?m=${f.slug}`} style="contour" className="px-6 py-[15px] text-prune">Voir mon profil public</Bouton>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Ce qu’il reste à faire. L’avion avance à chaque étape. */
function Depart({ f }: { f: Fiche }) {
  const etapes = [
    { nom: "Dossier accepté", texte: "Bravo, tu fais partie des mentors.", fait: true, lien: "", bouton: "" },
    { nom: "Complète ton profil", texte: "Ta photo, ta ville, ta présentation et tes horaires.", fait: profilPret(f), lien: "/espace-mentor/profil", bouton: "Compléter" },
    { nom: "Crée ta première offre", texte: "Ce que tu enseignes, ton tarif, en ligne ou en présentiel.", fait: f.offres.length > 0, lien: "/espace-mentor/proposer", bouton: "Créer" },
  ];
  const faites = etapes.filter((e) => e.fait).length;
  if (faites === etapes.length) return null;
  return (
    <section className="flex flex-col gap-4 rounded-[18px] bg-sable p-[18px] lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h2 className="titre text-[26px]/[31px]">Prêt au décollage ?</h2>
        <p className="text-[14px]/[19px] font-semibold">{`${faites} étapes sur ${etapes.length}`.replace("1 étapes", "1 étape")}</p>
      </div>
      <Trajet large={280} avance={faites / etapes.length} />
      <ol className="grid gap-2 lg:grid-cols-3 lg:gap-3">
        {etapes.map((e, i) => (
          <li key={e.nom} style={{ "--rang": i } as CSSProperties} className="entree flex flex-col items-start gap-2 rounded-[14px] bg-white p-4">
            <span className={`flex size-9 items-center justify-center rounded-full text-[16px]/[20px] font-bold ${e.fait ? "bg-corail text-white" : "bg-rose text-brique"}`}>{e.fait ? <Icone nom="valide" /> : i + 1}</span>
            <h3 className="text-[17px]/[23px] font-bold">{e.nom}</h3>
            <p className="text-[14px]/[20px] text-doux">{e.texte}</p>
            {!e.fait && <Bouton href={e.lien} style="contour" className="mt-auto px-4 py-[10px]">{e.bouton}</Bouton>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Offre({ o, remplacer }: { o: OffreReelle; remplacer: (f: Fiche) => void }) {
  const [sur, setSur] = useState(false);
  const retirer = () => appeler<Fiche>(`mentor/offres/${o.id}/retirer`, {}).then((f) => { remplacer(f); annoncer("Offre retirée."); }).catch((e: Error) => annoncer(e.message));
  return (
    <li className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className="text-[16px]/[22px] font-bold break-words">{o.intitule}</p>
        <p className="text-[13px]/[18px] font-medium text-doux">{`${CATEGORIES[o.categorie]} · ${FORMATS[o.format]}`}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="pr-2 text-[15px]/[20px] font-bold">{prix(o.tarif)}</span>
        <Bouton href={`/espace-mentor/proposer?offre=${o.id}`} style="carre" className="px-[14px] py-[10px]">Modifier</Bouton>
        <Bouton onClick={() => (sur ? retirer() : setSur(true))} style={sur ? "plein" : "carre"} className="px-[14px] py-[10px]">{sur ? "Oui, retirer" : "Retirer"}</Bouton>
      </div>
    </li>
  );
}

export function AccueilMentor() {
  const { donnees: f, erreur, remplacer } = useDonnees<Fiche>("mentor");
  const { compte } = useSession();
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_REEL} actif="Vue d’ensemble">
      {!f ? (
        <>
          <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">{`Bonjour, ${compte?.prenom} !`}</h1>
          <Attente erreur={erreur} />
        </>
      ) : (
        <>
          <Bienvenue f={f} />
          <Depart f={f} />
          <section className={CARTE}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={TITRE_CARTE}>Mes offres</h2>
              <Bouton href="/espace-mentor/proposer" style="carre" className="px-[15px] py-[11px]">Créer</Bouton>
            </div>
            {f.offres.length ? <ul className="flex flex-col">{f.offres.map((o) => <Offre key={o.id} o={o} remplacer={remplacer} />)}</ul> : <p className="text-[15px]/[22px] text-doux">Un cours, une langue, un instrument… Dis aux étudiants ce que tu peux leur apprendre.</p>}
          </section>
          <div className="grid gap-3 lg:grid-cols-2">
            <section className={CARTE}>
              <div className="flex items-center justify-between gap-3">
                <h2 className={TITRE_CARTE}>Mes horaires</h2>
                <Bouton href="/espace-mentor/profil#horaires" style="carre" className="px-[15px] py-[11px]">Changer</Bouton>
              </div>
              <div className="flex flex-wrap gap-[6px]">{joursDe(f).map((j) => <Etiquette key={j}>{j}</Etiquette>)}</div>
              <p className="text-[16px]/[22px] font-bold">{heuresDe(f)}</p>
            </section>
            <section className={CARTE}>
              <h2 className={TITRE_CARTE}>Demandes et messages</h2>
              <p className="text-[15px]/[22px] text-doux">Rien pour l’instant. Les demandes des étudiants arriveront ici dès que la réservation sera ouverte.</p>
            </section>
          </div>
        </>
      )}
    </CadreEspace>
  );
}
