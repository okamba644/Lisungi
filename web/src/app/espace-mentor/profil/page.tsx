import type { Metadata } from "next";
import { ProfilMentor } from "@/components/ProfilMentor";
import { Bientot } from "@/components/AccueilReel";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Mon profil" };

export default function Page() {
  return SERVEUR ? <ProfilMentor /> : <Bientot titre="Mon profil" />;
}
