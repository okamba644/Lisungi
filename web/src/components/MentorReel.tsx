"use client";

import { useSearchParams } from "next/navigation";
import { CATEGORIES, DUREES, FORMATS, heuresDe, joursDe, prix, versAnnuaire, type Fiche } from "@/lib/mentors-reels";
import { annees } from "@/lib/format";
import { AnnuaireDepuisAdresse } from "./AnnuaireDepuisAdresse";
import { Avatar } from "./Espace";
import { Icone } from "./Icones";
import { useSession } from "./Session";
import { Attente, useDonnees } from "./donnees";
import { Bouton, Etiquette } from "./ui";

/** Annuaire des vrais mentors : tous ceux dont le dossier est accepté. */
export function AnnuaireReel() {
  const { donnees, erreur } = useDonnees<Fiche[]>("mentors");
  if (!donnees) return <div className="contenu py-10"><Attente erreur={erreur} /></div>;
  return <AnnuaireDepuisAdresse mentors={donnees.map(versAnnuaire)} />;
}

const BLOC = "flex min-w-0 flex-col gap-[13px] rounded-[18px] border border-ligne bg-white p-[18px] lg:p-[26px]";

/** Profil public d’un vrai mentor : /mentors/profil?m=nom */
export function MentorReel() {
  const m = useSearchParams().get("m") ?? "";
  const connu = /^[a-z0-9-]+$/.test(m);
  const { donnees: f, erreur } = useDonnees<Fiche>(connu ? `mentors/${m}` : null);
  const { compte } = useSession();
  return (
    <div className="contenu pb-[30px] lg:pb-12">
      <div className="py-3 lg:py-5">
        <Bouton href="/mentors" style="contour">
          <Icone nom="retour" />
          Retour aux mentors
        </Bouton>
      </div>
      {!f ? (
        <Attente erreur={connu ? erreur : "Choisis un mentor dans l’annuaire."} />
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-[17px]">
            <section className="flex flex-col items-start gap-[15px] rounded-[20px] bg-rose p-[18px] lg:p-7">
              <Avatar photo={f.photo ?? undefined} nom={f.prenom} taille={96} />
              <Etiquette ton="sable">{`MENTOR · ${f.nationalite.toUpperCase()}`}</Etiquette>
              <h1 className="titre text-[34px]/[40px] break-words lg:text-[55px]/[57px]">{`${f.prenom} ${f.nom}`}</h1>
              <p className="text-[20px]/[27px] font-semibold break-words">{f.formation}</p>
              <div className="flex flex-wrap gap-3 text-[13px]/[18px] font-medium text-doux">
                {f.ville && <span className="flex items-center gap-[7px]"><Icone nom="lieu" />{f.ville}</span>}
                <span className="flex items-center gap-[7px]"><Icone nom="horloge" />{annees(new Date().getFullYear() - f.au_maroc_depuis)}</span>
              </div>
            </section>
            <section className={BLOC}>
              <h2 className="titre text-[23px]/[31px]">À propos</h2>
              <p className="text-[15px]/[23px] break-words whitespace-pre-line text-doux">{f.description}</p>
              <div className="flex flex-wrap gap-[6px]">
                {f.langues.map((x) => <Etiquette key={x}>{x}</Etiquette>)}
              </div>
            </section>
            <section className={BLOC}>
              <h2 className="titre text-[23px]/[31px]">Ses cours</h2>
              {f.offres.length === 0 && <p className="text-[15px]/[23px] text-doux">{`${f.prenom} prépare ses premières offres. Reviens bientôt !`}</p>}
              <ul className="flex flex-col">
                {f.offres.map((o) => (
                  <li key={o.id} className="flex flex-col gap-2 border-t border-ligne py-4 first:border-t-0 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 text-[18px]/[24px] font-bold break-words">{o.intitule}</h3>
                      <span className="shrink-0 text-[17px]/[24px] font-bold text-brique">{prix(o.tarif)}</span>
                    </div>
                    <p className="text-[15px]/[23px] break-words whitespace-pre-line text-doux">{o.description}</p>
                    <p className="text-[13px]/[18px] font-semibold">{[CATEGORIES[o.categorie], FORMATS[o.format], DUREES[o.duree as keyof typeof DUREES], o.langues.join(", ")].join(" · ")}</p>
                    {o.ville && <p className="flex items-center gap-[7px] text-[13px]/[18px] font-medium break-words text-doux"><Icone nom="lieu" />{[o.ville, o.lieu].filter(Boolean).join(", ")}</p>}
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside className="flex flex-col gap-3 rounded-[18px] border border-ligne bg-white p-[18px] lg:w-[340px] lg:shrink-0 lg:p-6">
            <h2 className="titre text-[25px]/[30px]">Ses disponibilités</h2>
            <div className="flex flex-wrap gap-[6px]">{joursDe(f).map((j) => <Etiquette key={j}>{j}</Etiquette>)}</div>
            <p className="text-[17px]/[23px] font-bold">{heuresDe(f)}</p>
            <p className="text-[13px]/[18px] text-doux">Heure du Maroc.</p>
            <p className="rounded-[12px] bg-sable p-3 text-[14px]/[20px] font-medium">La réservation en ligne arrive bientôt.</p>
            {compte?.role === "mentor" && `${compte.prenom} ${compte.nom}` === `${f.prenom} ${f.nom}` && <Bouton href="/espace-mentor/profil" style="contour" className="justify-center px-4 py-[11px]">Modifier mon profil</Bouton>}
          </aside>
        </div>
      )}
    </div>
  );
}
