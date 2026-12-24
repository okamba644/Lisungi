"use client";

import { CARTE, CadreEspace, TITRE_CARTE, type LienEspace } from "./Espace";
import { useSession } from "./Session";
import { Bouton, Etiquette } from "./ui";

const TEXTES = {
  etudiant: {
    titre: "Espace étudiant", sceau: "TON ESPACE ÉTUDIANT", accroche: "Ton compte est prêt. Trouve un mentor pour commencer.", bouton: "Trouver un mentor", lien: "/mentors",
    vides: [
      { nom: "Mes cours en ce moment", texte: "Tu n’es inscrit à aucun cours pour l’instant." },
      { nom: "Mes conversations", texte: "Tes échanges avec tes mentors apparaîtront ici." },
      { nom: "Facturation", texte: "Tu n’as aucune facture." },
    ],
  },
  mentor: {
    titre: "Espace mentor", sceau: "TON ESPACE MENTOR", accroche: "Ton dossier est validé, bienvenue parmi les mentors.", bouton: undefined, lien: undefined,
    vides: [
      { nom: "Demandes de séance", texte: "Aucune demande pour l’instant." },
      { nom: "Mes offres", texte: "Tu pourras bientôt créer tes offres de cours ici." },
      { nom: "Messages", texte: "Les étudiants pourront bientôt t’écrire ici." },
    ],
  },
};

/** Espace d’une vraie personne connectée. Vide tant que les réservations et la messagerie ne sont pas branchées. */
export function AccueilReel({ role }: { role: "etudiant" | "mentor" }) {
  const { compte } = useSession();
  const t = TEXTES[role];
  const menu: LienEspace[] = [{ href: role === "mentor" ? "/espace-mentor" : "/tableau-de-bord", nom: "Vue d’ensemble" }];
  return (
    <CadreEspace titre={t.titre} menu={menu} actif="Vue d’ensemble">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">{t.sceau}</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">{`Bonjour, ${compte?.prenom} !`}</h1>
        <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">{t.accroche}</p>
        {t.lien && <Bouton href={t.lien} className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">{t.bouton}</Bouton>}
      </section>
      {t.vides.map((v) => (
        <section key={v.nom} className={CARTE}>
          <h2 className={TITRE_CARTE}>{v.nom}</h2>
          <p className="text-[15px]/[22px] text-doux">{v.texte}</p>
        </section>
      ))}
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
