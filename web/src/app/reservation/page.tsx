import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { SERVEUR } from "@/lib/serveur";
import { Suspense } from "react";
import { Recapitulatif, RecapitulatifDepuisAdresse } from "@/components/Recapitulatif";
import { listerMentors } from "@/lib/api";

export const metadata: Metadata = { title: "Vérifie ta réservation" };

export default async function PageReservation() {
  if (SERVEUR) return <Bientot titre="Réserver une séance" />;
  const mentors = await listerMentors();
  const [m] = mentors;
  return (
    <Suspense fallback={<Recapitulatif mentor={m} date={m.creneaux[0].date} heure={m.creneaux[0].heures[0]} />}>
      <RecapitulatifDepuisAdresse mentors={mentors} />
    </Suspense>
  );
}
