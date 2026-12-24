/* Formes des données. Elles correspondent aux futures tables SQL. */

export type Creneau = { date: string; heures: string[] }; // date ISO : 2027-01-12

export type Mentor = {
  slug: string;
  nom: string;
  prenom: string;
  photo: string;
  etudes: string;
  filiere: string;
  pays: string;
  ville: string;
  anneesAuMaroc: number;
  resume: string;
  aPropos: string;
  matieres: string[];
  typesAide: string[];
  cours: string;
  tarif: number; // DH par heure
  creneaux: Creneau[];
};

/** Ce que montre une carte de l’annuaire. Un vrai mentor peut ne pas encore avoir de photo, de ville ou d’offre. */
export type MentorAnnuaire = Pick<Mentor, "slug" | "nom" | "prenom" | "etudes" | "filiere" | "pays" | "ville" | "anneesAuMaroc" | "resume" | "matieres" | "typesAide"> & {
  /** Présentation complète et description des cours, pour la recherche. */
  texte?: string; photo?: string; tarif: number | null; creneaux?: Creneau[]; dispo?: string; lien?: string;
};

export type Activite = {
  slug: string;
  nom: string;
  categorie: "Langues" | "Instruments";
  photo: string;
  resume: string;
  intro: string;
  programme: string;
  niveau: string;
  lieu: string;
  tarif: number;
  creneau: { date: string; heure: string };
};

export type Message = { auteur: "mentor" | "etudiant"; texte: string };

export type EspaceEtudiant = {
  prenom: string;
  seance: { mentor: Mentor; titre: string; date: string; debut: string; fin: string; statut: string };
  conversation: { mentor: Mentor; matiere: string; nonLus: number; horodatage: string; messages: Message[] };
  facture: { numero: string; objet: string; montant: number; statut: string };
};
