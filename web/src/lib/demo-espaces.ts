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
