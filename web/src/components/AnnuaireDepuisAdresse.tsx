"use client";

import { useSearchParams } from "next/navigation";
import type { MentorAnnuaire } from "@/lib/types";
import { Annuaire } from "./Annuaire";

/** Applique les filtres de l'adresse, ex. /mentors/?pays=Congo-Brazzaville&ville=Rabat */
export function AnnuaireDepuisAdresse({ mentors }: { mentors: MentorAnnuaire[] }) {
  const q = useSearchParams();
  const pays = q.get("pays") ?? "";
  const ville = q.get("ville") ?? "";
  return <Annuaire key={`${pays}|${ville}`} mentors={mentors} paysInitial={pays} villeInitiale={ville} />;
}
