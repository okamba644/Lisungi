import type { Avis, Compte } from "./demo-espaces";

/** Vrai quand le site est servi avec le serveur PHP (Docker). Faux pour la vitrine en ligne, qui garde ses exemples. */
export const SERVEUR = process.env.NEXT_PUBLIC_SERVEUR === "1";

export type Statut = "a_valider" | "valide" | "refuse";
export type CompteServeur = {
  prenom: string;
  nom: string;
  email: string;
  role: "etudiant" | "mentor" | "admin";
  photo: string | null;
  espace: string;
  ville: string | null;
  filiere: string | null;
  langue: "fr" | "en" | "ar";
  avis_messages: boolean;
  avis_seances: boolean;
  messages: number;
  statut: Statut | null;
  motif: string | null;
  avis: { id: number; titre: string; texte: string; type: "message" | "seance" | "annulation" | "facture" | "dossier"; lien: string; nouveau: boolean; le: string }[];
};
export type EtudiantResume = {
  id: number; prenom: string; nom: string; photo: string | null; email: string; nationalite: string | null; filiere: string | null; ville: string | null;
  au_maroc_depuis: number | null; profil_complet: number; actif: number; inscrit_le: string;
};
export type Seance = {
  id: number; statut: "demandee" | "confirmee" | "refusee" | "annulee" | "terminee"; format: "en_ligne" | "presentiel"; message: string | null; visio: string | null; conversation: number | null; motif: string | null; prix: number;
  debut: string; fin: string; demandee_le: string; intitule: string; ville: string | null; lieu: string | null;
  etudiant_id: number; mentor_slug: string; etudiant: string; etudiant_photo: string | null; mentor: string; mentor_photo: string | null;
};
/** Un étudiant ou un mentor, tel que le super admin le gère. */
export type CompteGere = {
  id: number; role: "etudiant" | "mentor"; prenom: string; nom: string; email: string; photo: string | null; nationalite: string | null; filiere: string | null;
  ville: string | null; au_maroc_depuis: number | null; actif: number; dossier: number | null; formation: string | null; description: string | null; statut: Statut | null;
};
export type Piece = { id: number; type: "fichier" | "image" | "audio"; nom: string; taille: number; duree: number | null };
export type Conversation = {
  id: number; nom: string; photo: string | null; filiere: string | null; actif: boolean; en_ligne: boolean; le: string | null; non_lus: number;
  dernier: { moi: boolean; texte: string; piece: Piece["type"] | null } | null;
};
export type MessageRecu = { id: number; moi: boolean; texte: string; le: string; piece: Piece | null };
export type DossierResume = { id: number; compte: number; actif: number; nom: string; photo: string | null; formation: string; statut: Statut; envoye_le: string };
export type DossierComplet = {
  id: number; compte: number; actif: number; prenom: string; nom: string; photo: string | null; email: string; nationalite: string; au_maroc_depuis: number; formation: string; description: string;
  statut: Statut; motif_refus: string | null; envoye_le: string; langues: string[];
  disponibilites: { jour: number; de: string; a: string }[]; diplomes: { id: number; nom: string; taille: number }[];
};

/** Appelle le serveur. En cas de refus, l’erreur contient un message à montrer tel quel. */
export async function appeler<T>(chemin: string, corps?: object): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/${chemin}`, corps === undefined ? { cache: "no-store" } : {
      method: "POST",
      headers: { "X-Lisungi": "1", ...(corps instanceof FormData ? {} : { "Content-Type": "application/json" }) },
      body: corps instanceof FormData ? corps : JSON.stringify(corps),
    });
  } catch {
    throw new Error("Le serveur ne répond pas. Vérifie ta connexion.");
  }
  const lu = await r.json().catch(() => null);
  if (!r.ok || lu === null) throw new Error(lu?.erreur ?? (r.status === 413 ? "Tes fichiers sont trop lourds." : r.status === 429 ? "Trop de demandes. Attends une minute." : "Le serveur a un souci. Réessaie dans un instant."));
  return lu as T;
}

const ICONES = { message: "message", seance: "seance", annulation: "annule", facture: "facture", dossier: "document" } as const;
const ROLES = { etudiant: "Étudiant", mentor: "Mentor", admin: "Super admin" } as const;

/** « 2027-01-10 10:00:00 » devient « 10 janvier à 10:00 ». */
export const dateServeur = (le: string) => new Date(le.replace(" ", "T")).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** Compte du serveur, sous la forme attendue par la barre du haut. */
export const versCompte = (c: CompteServeur): Compte => ({
  prenom: c.prenom || "Mon compte",
  nom: c.nom,
  role: ROLES[c.role],
  email: c.email,
  photo: c.photo ?? undefined,
  espace: c.espace,
  avis: c.avis.map((a): Avis => ({ id: a.id, titre: a.titre, texte: a.texte, quand: dateServeur(a.le), lien: a.lien, icone: ICONES[a.type], nouveau: a.nouveau })),
});
