/* Exemples pour les maquettes des espaces. Remplacés par la base SQL ensuite. */

export type Fil = {
  id: string;
  nom: string;
  photo?: string;
  sousTitre: string;
  enLigne: boolean;
  nonLus: number;
  heure: string;
  jour: string;
  ecrit?: boolean;
  messages: { moi: boolean; texte: string; heure: string; vu?: boolean }[];
};

const CALEB = "/images/mentor-grace-caleb.webp";

export const FILS_ETUDIANT: Fil[] = [
  {
    id: "grace-caleb-okamba",
    nom: "Grâce Caleb Okamba",
    photo: CALEB,
    sousTitre: "Mentor · Développement full-stack",
    enLigne: true,
    nonLus: 0,
    heure: "17:31",
    jour: "Lundi 11 janvier",
    ecrit: true,
    messages: [
      { moi: false, texte: "Salut Naomie ! Quels sujets aimerais-tu revoir avant la séance ?", heure: "17:24" },
      { moi: true, texte: "Bonjour Grâce Caleb ! J’aimerais revoir les API REST et faire quelques exercices.", heure: "17:27" },
      { moi: false, texte: "Parfait. Tu as déjà un projet sur lequel on peut s’appuyer ?", heure: "17:29" },
      { moi: true, texte: "Oui, une petite boutique en ligne pour l’école.", heure: "17:31", vu: true },
    ],
  },
  {
    id: "amina-ilunga",
    nom: "Amina Ilunga",
    photo: "/images/mentor-amina.webp",
    sousTitre: "Mentor · Algorithmique et Python",
    enLigne: false,
    nonLus: 2,
    heure: "14:05",
    jour: "Lundi 11 janvier",
    messages: [{ moi: false, texte: "Oui, je suis libre mercredi à 17:00.", heure: "14:05" }],
  },
  {
    id: "kadi-diop",
    nom: "Kadi Diop",
    photo: "/images/mentor-kadi.webp",
    sousTitre: "Mentor · Orientation",
    enLigne: false,
    nonLus: 0,
    heure: "Sam.",
    jour: "Samedi 9 janvier",
    messages: [{ moi: true, texte: "Merci pour tes conseils !", heure: "11:12", vu: true }],
  },
];

/** Les cours auxquels l’étudiant est inscrit en ce moment. */
export const COURS_ETUDIANT = [
  { nom: "Développement full-stack", mentor: "Grâce Caleb Okamba", photo: CALEB, quand: "Mar. 12 janv. · 18:00", statut: "Confirmée", lien: "/reservation?mentor=grace-caleb-okamba" },
  { nom: "Algorithmique et Python", mentor: "Amina Ilunga", photo: "/images/mentor-amina.webp", quand: "Mer. 13 janv. · 17:00", statut: "En attente", lien: "/reservation?mentor=amina-ilunga" },
];

/** Les cours proposés par le mentor. */
export const OFFRES_MENTOR = [
  { nom: "Développement full-stack", detail: "En ligne · 60 minutes", prix: 150, inscrits: 2 },
  { nom: "DevOps et Docker", detail: "En ligne · 60 minutes", prix: 150, inscrits: 1 },
];

export const FILS_MENTOR: Fil[] = [
  {
    ...FILS_ETUDIANT[0],
    id: "naomie",
    nom: "Naomie",
    photo: undefined,
    sousTitre: "Étudiante · Séance le mar. 12 janv. à 18:00",
    ecrit: false,
    nonLus: 1,
    messages: FILS_ETUDIANT[0].messages.map((m) => ({ ...m, moi: !m.moi, vu: false })),
  },
  {
    id: "junior",
    nom: "Junior",
    sousTitre: "Étudiant · Nouvelle demande",
    enLigne: true,
    nonLus: 1,
    heure: "16:48",
    jour: "Lundi 11 janvier",
    messages: [{ moi: false, texte: "Bonjour, est-ce que tu aides aussi pour Docker ?", heure: "16:48" }],
  },
  {
    id: "prisca",
    nom: "Prisca",
    sousTitre: "Étudiante",
    enLigne: false,
    nonLus: 0,
    heure: "Dim.",
    jour: "Dimanche 10 janvier",
    messages: [{ moi: true, texte: "Avec plaisir, à bientôt !", heure: "19:02", vu: true }],
  },
];

export const DEMANDES = [
  { nom: "Junior", sujet: "DevOps et Docker", quand: "Jeu. 14 janv. · 18:00–19:00", prix: 150, mot: "Je débute, j’aimerais comprendre les bases." },
  { nom: "Yann", sujet: "Développement full-stack", quand: "Jeu. 14 janv. · 19:30–20:30", prix: 150, mot: "J’ai un projet à rendre fin janvier." },
];

export const ADMIN = {
  affaires: {
    total: 14540, donnes: 13500, a_venir: 1040, ce_mois: 5240, cours: 128,
    mois: [["2026-09-01", 1200], ["2026-10-01", 2250], ["2026-11-01", 2700], ["2026-12-01", 3150], ["2027-01-01", 5240], ["2027-02-01", 0]].map(([mois, n]) => ({ mois: String(mois), n: Number(n) })),
  },
  indicateurs: [
    { n: "128", nom: "Étudiants", detail: "+12 cette semaine" },
    { n: "14", nom: "Mentors", detail: "2 à valider" },
    { n: "46", nom: "Séances en janvier", detail: "9 cette semaine" },
    { n: "5 240 DH", nom: "Payés en janvier", detail: "46 factures" },
  ],
  semaines: [
    { nom: "23 nov.", n: 5 }, { nom: "30 nov.", n: 8 }, { nom: "7 déc.", n: 11 }, { nom: "14 déc.", n: 14 },
    { nom: "21 déc.", n: 6 }, { nom: "28 déc.", n: 7 }, { nom: "4 janv.", n: 16 }, { nom: "11 janv.", n: 21 },
  ],
  aValider: [
    { nom: "Merveille", detail: "Master 1 · Droit · Rabat" },
    { nom: "Ibrahim", detail: "Diplômé · Comptabilité · Fès" },
  ],
  activite: [
    { heure: "17:31", texte: "Naomie a écrit à Grâce Caleb Okamba" },
    { heure: "16:50", texte: "Junior a demandé une séance de DevOps" },
    { heure: "15:12", texte: "Ibrahim s’est inscrit comme mentor" },
    { heure: "14:05", texte: "Amina Ilunga a répondu à Naomie" },
  ],
  seances: [
    { etudiant: "Naomie", mentor: "Grâce Caleb Okamba", quand: "Mar. 12 janv. · 18:00", prix: "150 DH", statut: "Confirmée" },
    { etudiant: "Junior", mentor: "Grâce Caleb Okamba", quand: "Jeu. 14 janv. · 18:00", prix: "150 DH", statut: "En attente" },
    { etudiant: "Prisca", mentor: "Kadi Diop", quand: "Jeu. 14 janv. · 19:00", prix: "80 DH", statut: "Confirmée" },
  ],
};

export type Avis = { id?: number; titre: string; texte: string; quand: string; lien: string; icone: "message" | "annule" | "facture" | "seance" | "document"; nouveau?: boolean };

/** Notifications de chaque rôle. En service, elles arrivent en direct. */
export const NOTIFICATIONS: Record<Compte["role"], Avis[]> = {
  "Étudiant": [],
  "Étudiante": [
    { titre: "Amina Ilunga t’a répondu", texte: "Oui, je suis libre mercredi à 17:00.", quand: "Il y a 5 min", lien: "/espace-etudiant/messages", icone: "message", nouveau: true },
    { titre: "Cours annulé", texte: "Orientation avec Kadi Diop, samedi 16 janvier à 10:00.", quand: "Il y a 1 h", lien: "/tableau-de-bord#cours", icone: "annule", nouveau: true },
    { titre: "Facture non payée", texte: "LIS-2027-002 · Algorithmique et Python · 100 DH", quand: "Aujourd’hui, 09:00", lien: "/tableau-de-bord#factures", icone: "facture", nouveau: true },
    { titre: "Séance confirmée", texte: "Développement full-stack, mardi 12 janvier à 18:00.", quand: "Hier", lien: "/tableau-de-bord#cours", icone: "seance" },
  ],
  Mentor: [
    { titre: "Naomie t’a répondu", texte: "Oui, une petite boutique en ligne pour l’école.", quand: "Il y a 5 min", lien: "/espace-mentor/messages", icone: "message", nouveau: true },
    { titre: "Nouvelle demande de séance", texte: "Junior · DevOps et Docker, jeudi 14 janvier à 18:00.", quand: "Il y a 40 min", lien: "/espace-mentor#demandes", icone: "seance", nouveau: true },
    { titre: "Séance payée", texte: "Naomie · Développement full-stack · 150 DH", quand: "Hier", lien: "/espace-mentor#seances", icone: "facture" },
  ],
  "Super admin": [
    { titre: "Nouveau dossier de mentor", texte: "Ibrahim a envoyé son dossier.", quand: "Il y a 2 h", lien: "/admin/dossier", icone: "document", nouveau: true },
    { titre: "Nouveau dossier de mentor", texte: "Merveille a envoyé son dossier.", quand: "Hier", lien: "/admin/dossier", icone: "document", nouveau: true },
  ],
};

/** Tous les dossiers reçus par le super admin. */
export const DOSSIERS = [
  { nom: "Ibrahim", detail: "Diplômé · Comptabilité · Fès", recu: "Reçu le 11 janv.", statut: "À valider" },
  { nom: "Merveille", detail: "Master 1 · Droit · Rabat", recu: "Reçu le 10 janv.", statut: "À valider" },
  { nom: "Kadi Diop", detail: "Diplômée · Orientation · Rabat", recu: "Reçu le 4 janv.", statut: "Validé" },
  { nom: "Amina Ilunga", detail: "Informatique · Rabat", recu: "Reçu le 2 janv.", statut: "Validé" },
  { nom: "Serge", detail: "Licence 1 · Gestion · Marrakech", recu: "Reçu le 28 déc.", statut: "Refusé" },
];

/** Dossier détaillé, envoyé à l’étape 2 de l’inscription d’un mentor. */
export const DOSSIER = {
  prenom: "Merveille",
  nom: "Mbadinga",
  email: "merveille@exemple.com",
  recu: "Dossier reçu le 10 janvier 2027",
  description: "J’aide les étudiants de première année à comprendre le droit marocain, à préparer leurs examens et à organiser leurs révisions.",
  infos: [
    { nom: "Nationalité", valeur: "Gabon" },
    { nom: "Au Maroc depuis", valeur: "2022" },
    { nom: "Formation", valeur: "Master 1 en droit, Rabat" },
    { nom: "Langues parlées", valeur: "Français, Anglais" },
    { nom: "Jours disponibles", valeur: "Mercredi, samedi" },
    { nom: "Horaires", valeur: "17:00–20:00" },
    { nom: "Adresse e-mail", valeur: "merveille@exemple.com" },
  ],
  diplomes: [
    { nom: "Licence en droit.pdf", taille: "1,2 Mo" },
    { nom: "Baccalauréat.pdf", taille: "0,8 Mo" },
  ],
};

export type Compte = { nom: string; prenom: string; role: "Étudiante" | "Étudiant" | "Mentor" | "Super admin"; email: string; photo?: string; espace: string; avis?: Avis[] };

/** Qui est connecté, le temps des maquettes : dépend de l'espace affiché. */
export function compteDeDemo(chemin: string): Compte | undefined {
  const caleb = { nom: "Okamba", prenom: "Grâce Caleb", photo: CALEB };
  if (chemin.startsWith("/inscription/mentor/verification"))
    return {
      nom: "Mbadinga", prenom: "Merveille", role: "Mentor", email: "merveille@exemple.com", espace: "/inscription/mentor/verification",
      avis: [{ titre: "Dossier bien reçu", texte: "L’équipe Lisungi le vérifie. Tu seras prévenue ici et par e-mail.", quand: "À l’instant", lien: "/inscription/mentor/verification", icone: "document", nouveau: true }],
    };
  if (chemin.startsWith("/admin")) return { ...caleb, role: "Super admin", email: "admin@exemple.com", espace: "/admin" };
  if (/^\/(espace-mentor|parametres)/.test(chemin)) return { ...caleb, role: "Mentor", email: "caleb@exemple.com", espace: "/espace-mentor" };
  if (/^\/(espace-etudiant|tableau-de-bord|messages|reservation)/.test(chemin)) return { nom: "", prenom: "Naomie", role: "Étudiante", email: "naomie@exemple.com", espace: "/tableau-de-bord" };
}
