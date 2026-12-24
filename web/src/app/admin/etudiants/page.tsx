import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { EtudiantsReel } from "@/components/AdminReel";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Étudiants", robots: { index: false } };

export default function Page() {
  return SERVEUR ? <EtudiantsReel /> : <Bientot titre="Étudiants" />;
}
