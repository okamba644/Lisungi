import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { SeancesAdmin } from "@/components/Seances";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Séances", robots: { index: false } };

export default function Page() {
  return SERVEUR ? <SeancesAdmin /> : <Bientot titre="Séances" />;
}
