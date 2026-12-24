import type { MentorAnnuaire } from "./types";

export type OffreReelle = {
  id: number; intitule: string; categorie: keyof typeof CATEGORIES; description: string; format: keyof typeof FORMATS;
  ville: string | null; lieu: string | null; duree: number; tarif: number; langues: string[];
};
/** Fiche publique d’un mentor, telle que le serveur la donne. */
export type Fiche = {
  slug: string; prenom: string; nom: string; photo: string | null; nationalite: string; filiere: string | null; ville: string | null; au_maroc_depuis: number;
  formation: string; description: string; langues: string[]; disponibilites: { jour: number; de: string; a: string }[]; offres: OffreReelle[];
};

export const CATEGORIES = { cours: "Cours", langue: "Langue", instrument: "Instrument", loisir: "Autre loisir" } as const;
export const FORMATS = { en_ligne: "En ligne", presentiel: "En présentiel", les_deux: "En ligne ou en présentiel" } as const;
export const DUREES = { 60: "1 heure", 90: "1 h 30", 120: "2 heures" } as const;
const JOURS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];

export const prix = (tarif: number) => (tarif ? `${tarif} DH / h` : "Gratuit");
export const joursDe = (f: Fiche) => f.disponibilites.map((d) => JOURS[d.jour - 1]);
export const heuresDe = (f: Fiche) => (f.disponibilites[0] ? `${f.disponibilites[0].de}–${f.disponibilites[0].a}` : "");
/** Il manque quoi pour que le profil donne envie ? */
export const profilPret = (f: Fiche) => Boolean(f.photo && f.ville && f.filiere && f.disponibilites.length);

export const versAnnuaire = (f: Fiche): MentorAnnuaire => ({
  slug: f.slug,
  lien: `/mentors/profil?m=${f.slug}`,
  nom: `${f.prenom} ${f.nom}`,
  prenom: f.prenom,
  photo: f.photo ?? undefined,
  etudes: f.formation,
  filiere: f.filiere ?? "",
  pays: f.nationalite,
  ville: f.ville ?? "",
  anneesAuMaroc: new Date().getFullYear() - f.au_maroc_depuis,
  resume: f.description.length > 140 ? `${f.description.slice(0, 137).trimEnd()}…` : f.description,
  texte: [f.description, ...f.offres.map((o) => o.description)].join(" \n "),
  matieres: f.offres.map((o) => o.intitule),
  typesAide: [...new Set(f.offres.map((o) => CATEGORIES[o.categorie]))],
  tarif: f.offres.length ? Math.min(...f.offres.map((o) => o.tarif)) : null,
  dispo: joursDe(f).join(" "),
});
