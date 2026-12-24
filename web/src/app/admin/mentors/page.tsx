import type { Metadata } from "next";
import { Suspense } from "react";
import { DossiersReel } from "@/components/AdminReel";
import { SERVEUR } from "@/lib/serveur";
import { Avatar, CARTE, CadreEspace, MENU_ADMIN, TITRE_CARTE } from "@/components/Espace";
import { Bouton, Etiquette } from "@/components/ui";
import { DOSSIERS } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Dossiers des mentors", robots: { index: false } };

const GROUPES = [
  { titre: "À valider", statuts: ["À valider"] },
  { titre: "Déjà traités", statuts: ["Validé", "Refusé"] },
];

export default function Page() {
  if (SERVEUR) return <Suspense><DossiersReel /></Suspense>;
  return (
    <CadreEspace titre="Super admin" menu={MENU_ADMIN} actif="Mentors">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Dossiers des mentors.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">Chaque personne qui s’inscrit comme mentor arrive ici. Son espace s’ouvre quand tu valides.</p>
      </header>
      {GROUPES.map((g) => (
        <section key={g.titre} className={CARTE}>
          <h2 className={TITRE_CARTE}>{g.titre}</h2>
          <ul className="flex flex-col">
            {DOSSIERS.filter((d) => g.statuts.includes(d.statut)).map((d) => (
              <li key={d.nom} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
                <div className="flex flex-1 items-center gap-3">
                  <Avatar nom={d.nom} />
                  <div className="flex flex-col gap-px">
                    <p className="text-[16px]/[22px] font-bold">{d.nom}</p>
                    <p className="text-[14px]/[19px] text-doux">{d.detail}</p>
                    <p className="text-[13px]/[18px] font-medium text-doux">{d.recu}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Etiquette ton={d.statut === "À valider" ? "sable" : d.statut === "Refusé" ? "contour" : "rose"}>{d.statut}</Etiquette>
                  <Bouton href="/admin/dossier" style={d.statut === "À valider" ? "plein" : "contour"} className="px-4 py-[11px]">Voir le dossier</Bouton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </CadreEspace>
  );
}
