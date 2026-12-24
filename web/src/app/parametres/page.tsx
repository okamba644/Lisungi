import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { SERVEUR } from "@/lib/serveur";
import { CadreEspace, type LienEspace } from "@/components/Espace";
import { Reglages } from "@/components/Reglages";
import { compteDeDemo } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Paramètres" };

const MENU: LienEspace[] = [
  { href: "#profil", nom: "Mon profil" },
  { href: "#langue", nom: "Langue" },
  { href: "#notifications", nom: "Notifications" },
  { href: "#securite", nom: "Mot de passe" },
  { href: "#confidentialite", nom: "Confidentialité" },
];

export default function Page() {
  if (SERVEUR) return <Bientot titre="Paramètres" />;
  return (
    <CadreEspace titre="Paramètres" menu={MENU} actif="Mon profil">
      <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Paramètres</h1>
      <Reglages compte={compteDeDemo("/parametres")!} />
    </CadreEspace>
  );
}
