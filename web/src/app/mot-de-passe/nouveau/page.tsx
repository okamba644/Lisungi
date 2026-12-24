import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { NouveauMotDePasse } from "@/components/MotDePasseOublie";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return SERVEUR ? <NouveauMotDePasse /> : <Bientot titre="Nouveau mot de passe" />;
}
