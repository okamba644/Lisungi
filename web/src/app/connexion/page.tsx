import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnexionDepuisAdresse } from "@/components/ConnexionDepuisAdresse";
import { Connexion } from "@/components/Acces";
import { listerMentors } from "@/lib/api";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Se connecter" };

export default async function Page() {
  return (
    <Suspense fallback={<Connexion />}>
      <ConnexionDepuisAdresse mentors={(SERVEUR ? [] : await listerMentors()).map(({ slug, nom, photo }) => ({ slug, nom, photo }))} />
    </Suspense>
  );
}
