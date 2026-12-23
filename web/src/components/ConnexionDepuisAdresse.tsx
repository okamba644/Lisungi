"use client";

import { useSearchParams } from "next/navigation";
import { Connexion } from "./Acces";

/** ?mentor=slug : on vient du bouton « Contacter ». */
export function ConnexionDepuisAdresse({ mentors }: { mentors: { slug: string; nom: string; photo: string }[] }) {
  const slug = useSearchParams().get("mentor");
  return <Connexion mentor={mentors.find((m) => m.slug === slug)} />;
}
