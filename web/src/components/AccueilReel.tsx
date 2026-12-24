"use client";

import { CadreEspace, type LienEspace } from "./Espace";
import { MesSeances } from "./Seances";
import { useSession } from "./Session";
import { Bouton, Etiquette } from "./ui";

const TEXTES = {
  etudiant: {
    titre: "Espace étudiant", sceau: "TON ESPACE ÉTUDIANT", accroche: "Trouve un mentor et réserve ta séance.", bouton: "Trouver un mentor", lien: "/mentors",
  },
};

/** Espace d’une vraie personne connectée. Vide tant que les réservations et la messagerie ne sont pas branchées. */
export function AccueilReel({ role }: { role: "etudiant" }) {
  const { compte } = useSession();
  const t = TEXTES[role];
  const menu: LienEspace[] = [{ href: "/tableau-de-bord", nom: "Vue d’ensemble" }];
  return (
    <CadreEspace titre={t.titre} menu={menu} actif="Vue d’ensemble">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">{t.sceau}</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">{`Bonjour, ${compte?.prenom} !`}</h1>
        <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">{t.accroche}</p>
        {t.lien && <Bouton href={t.lien} className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">{t.bouton}</Bouton>}
      </section>
      <MesSeances vu="etudiant" />
    </CadreEspace>
  );
}

/** Page dont la partie serveur n’est pas encore écrite. */
export function Bientot({ titre }: { titre: string }) {
  const { compte } = useSession();
  return (
    <div className="contenu flex flex-col items-start gap-4 py-[45px] lg:py-24">
      <h1 className="titre text-[42px]/[44px] lg:text-[72px]/[74px]">{titre}</h1>
      <p className="max-w-[46ch] text-[17px]/[25px] text-doux lg:text-[20px]/[29px]">Cette partie arrive bientôt.</p>
      <Bouton href={compte?.espace ?? "/"} className="px-6 py-[15px]">Retour</Bouton>
    </div>
  );
}
