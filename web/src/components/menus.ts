"use client";

import type { LienEspace } from "./Espace";
import { useSession } from "./Session";

export function useMenuMentor(): LienEspace[] {
  const { compte } = useSession();
  return [
    { href: "/espace-mentor", nom: "Vue d’ensemble" },
    { href: "/espace-mentor/messages", nom: "Messages", compte: compte?.messages },
    { href: "/espace-mentor/profil", nom: "Mon profil" },
    { href: "/espace-mentor/proposer", nom: "Créer une offre" },
  ];
}

export function useMenuEtudiant(): LienEspace[] {
  const { compte } = useSession();
  return [
    { href: "/tableau-de-bord", nom: "Vue d’ensemble" },
    { href: "/espace-etudiant/messages", nom: "Messages", compte: compte?.messages },
    { href: "/mentors", nom: "Trouver un mentor" },
  ];
}
