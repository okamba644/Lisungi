import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { DemanderLien } from "@/components/MotDePasseOublie";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false }, referrer: "no-referrer" };

export default function Page() {
  return SERVEUR ? <DemanderLien /> : <Bientot titre="Mot de passe oublié" />;
}
