import type { MentorAnnuaire } from "./types";

/** Sans accents ni majuscules, pour comparer. */
export const simplifier = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, " ").toLowerCase();

/** Les mots qui montrent qu’un mentor connaît une filière. Un mot trouve aussi sa suite : « programm » trouve « programmation ». Les mots de trois lettres ou moins doivent être seuls. */
const MOTS: Record<string, string> = {
  "Informatique": "informatique, logiciel, developp, programm, algorithm, systeme d information, systemes d information, devops, full-stack, full stack, python, java, php, base de donnees, bases de donnees, sql, linux, computer science",
  "Développement web et mobile": "developpement web, developpement mobile, developpeur, full-stack, full stack, frontend, front-end, backend, back-end, javascript, react, php, laravel, node, flutter, android, ios, html, css, wordpress, site web, sites web, application mobile, applications mobiles",
  "Réseaux et télécoms": "reseau, telecom, cisco, ccna, administration systeme, vpn, linux",
  "Cybersécurité": "cybersecurite, cyber securite, securite informatique, securite des systemes, pentest, cryptograph",
  "Data et intelligence artificielle": "data, intelligence artificielle, machine learning, deep learning, big data, statisti, power bi, python",
  "Mathématiques": "math, algebre, analyse numerique, probabilite, statisti, geometrie",
  "Physique": "physique, mecanique, electromagnet, optique, thermodynam",
  "Chimie": "chimi",
  "Biologie": "biolog, genetique, svt, microbiolog, biochimi",
  "Génie civil": "genie civil, btp, batiment, beton, resistance des materiaux, topograph, travaux publics, autocad",
  "Génie électrique": "genie electrique, electricite, electrique, electroni, automatisme, electrotechni",
  "Génie mécanique": "genie mecanique, mecanique, solidworks, catia, maintenance industrielle",
  "Génie industriel": "genie industriel, production industrielle, qualite, lean, maintenance",
  "Architecture": "architecte, architecture d interieur, architecture et, ecole d architecture, urbanis, autocad, revit",
  "Agronomie": "agronom, agricol, agriculture, agroalimentaire, veterinaire",
  "Environnement": "environnement, ecolog, developpement durable, energies renouvelables, energie renouvelable",
  "Médecine": "medecin, medical, anatomie, physiologie, chirurgi",
  "Pharmacie": "pharmac",
  "Médecine dentaire": "dentaire, dentiste, odontolog",
  "Soins infirmiers": "infirmier, sage-femme, soins",
  "Économie": "econom, microeconom, macroeconom, econometr",
  "Gestion": "gestion, controle de gestion, administration des entreprises, entrepreneur, comptab",
  "Management": "management, manager, entrepreneur, gestion de projet, leadership, strategie",
  "Comptabilité et finance": "comptab, financ, audit, fiscal, controle de gestion",
  "Marketing": "marketing, publicite, reseaux sociaux, community manager, seo, communication digitale",
  "Commerce international": "commerce, import, export, douane, vente",
  "Logistique et transport": "logistique, transport, supply chain, approvisionnement",
  "Ressources humaines": "ressources humaines, rh, recrutement",
  "Banque et assurance": "banque, bancaire, assurance, actuariat",
  "Droit": "droit, juridique, juriste, avocat, notari",
  "Sciences politiques": "science politique, sciences politiques, gouvernance, politique publique, politiques publiques",
  "Relations internationales": "relations internationales, diplomat, geopolitique, cooperation internationale",
  "Sociologie et psychologie": "sociolog, psycholog, anthropolog",
  "Lettres et langues": "lettres, litterature, linguisti, langue, anglais, espagnol, arabe, lingala",
  "Traduction": "traduc, interpretariat, interprete",
  "Journalisme et communication": "journalis, communication, media, redaction",
  "Enseignement": "enseignant, enseignement, pedagog, professeur, soutien scolaire",
  "Arts et design": "design, graphis, dessin, beaux-arts, illustrat, photoshop, figma, ux",
  "Audiovisuel et cinéma": "audiovisuel, cinema, montage, video, realisation, photograph",
  "Tourisme et hôtellerie": "touris, hotel, restauration, cuisine",
  "Sport": "sport, coach sportif, fitness, football, basket",
  "Classes préparatoires": "classe preparatoire, classes preparatoires, cpge, prepa, mpsi, pcsi, concours",
  "Lycée": "lycee, baccalaureat, bac, terminale",
};
const REGLES = new Map(Object.entries(MOTS).map(([f, mots]) => [f, new RegExp(`(^|[^a-z0-9])(${mots.split(", ").map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (m.length < 4 ? "(?![a-z0-9])" : "")).join("|")})`)]));

const texteDe = (m: MentorAnnuaire) => simplifier([m.etudes, m.texte ?? m.resume, ...m.matieres].join(" \n "));

/** 2 : c’est sa filière. 1 : son profil ou ses cours en parlent. 0 : rien à voir. */
export function correspondFiliere(m: MentorAnnuaire, filiere: string): 0 | 1 | 2 {
  if (m.filiere === filiere) return 2;
  return REGLES.get(filiere)?.test(texteDe(m)) ? 1 : 0;
}

/** Tous les mots tapés doivent se trouver quelque part dans le profil. */
export function correspondRecherche(m: MentorAnnuaire, q: string): boolean {
  const t = simplifier([m.nom, m.filiere, m.pays, m.ville].join(" ")) + " " + texteDe(m);
  return simplifier(q).split(/\s+/).filter(Boolean).every((mot) => t.includes(mot));
}
