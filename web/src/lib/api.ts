import { ACTIVITES, MENTORS } from "./donnees-demo";
import type { Activite, EspaceEtudiant, Mentor } from "./types";

/*
 * SEUL point d'accès aux données du site.
 *
 * Aujourd'hui : données de démonstration.
 * Demain : appels à l'API PHP (reliée à la base SQL), par exemple
 *
 *   const API = process.env.NEXT_PUBLIC_API_URL;
 *   export async function listerMentors(): Promise<Mentor[]> {
 *     return (await fetch(`${API}/mentors`)).json();
 *   }
 *
 * Les pages n'ont pas à changer tant que les types de `types.ts` sont respectés.
 */

export async function listerMentors(): Promise<Mentor[]> {
  return MENTORS;
}

export async function trouverMentor(slug: string): Promise<Mentor | undefined> {
  return MENTORS.find((m) => m.slug === slug);
}

export async function listerActivites(): Promise<Activite[]> {
  return ACTIVITES;
}

export async function trouverActivite(slug: string): Promise<Activite | undefined> {
  return ACTIVITES.find((a) => a.slug === slug);
}

export async function lireEspaceEtudiant(): Promise<EspaceEtudiant> {
  const mentor = MENTORS[0];
  return {
    prenom: "Naomie",
    seance: { mentor, titre: "Développement", date: "2027-01-12", debut: "18:00", fin: "19:00", statut: "Confirmée" },
    conversation: {
      mentor,
      matiere: "Full-stack",
      nonLus: 1,
      horodatage: "Lundi 11 janvier · 17:24",
      messages: [
        { auteur: "mentor", texte: "Salut Naomie ! Quels sujets aimerais-tu revoir avant la séance ?" },
        { auteur: "etudiant", texte: "Bonjour Grâce Caleb ! J’aimerais revoir les API REST et faire quelques exercices." },
      ],
    },
    facture: { numero: "LIS-2027-001", objet: "Développement", montant: 150, statut: "Payée" },
  };
}
