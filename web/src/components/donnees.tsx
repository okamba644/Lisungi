"use client";

import { useEffect, useState } from "react";
import { appeler } from "@/lib/serveur";

/** Lit une adresse du serveur. `null` : rien à demander. */
export function useDonnees<T>(chemin: string | null) {
  const [etat, setEtat] = useState<{ donnees?: T; erreur?: string }>({});
  useEffect(() => {
    if (!chemin) return;
    let actuel = true;
    appeler<T>(chemin)
      .then((donnees) => actuel && setEtat({ donnees }))
      .catch((e: Error) => actuel && setEtat({ erreur: e.message }));
    return () => {
      actuel = false;
    };
  }, [chemin]);
  return { ...etat, remplacer: (donnees: T) => setEtat({ donnees }) };
}

export function Attente({ erreur }: { erreur?: string }) {
  return <p role="status" className="text-[15px]/[22px] text-doux">{erreur ?? "Un instant…"}</p>;
}
