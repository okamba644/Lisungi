import type { Metadata } from "next";
import { Suspense } from "react";
import { DossierReel } from "@/components/AdminReel";
import { SERVEUR } from "@/lib/serveur";
import { ActionAVenir } from "@/components/ActionAVenir";
import { DecisionDossier } from "@/components/DecisionDossier";
import { Avatar, CARTE, CadreEspace, MENU_ADMIN, TITRE_CARTE } from "@/components/Espace";
import { Icone } from "@/components/Icones";
import { Bouton, Etiquette } from "@/components/ui";
import { DOSSIER as D } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Dossier d’un mentor", robots: { index: false } };

export default function Page() {
  if (SERVEUR) return (
      <Suspense>
        <DossierReel />
      </Suspense>
    );
  return (
    <CadreEspace titre="Super admin" menu={MENU_ADMIN} actif="Mentors">
      <Bouton href="/admin/mentors" style="carre" className="self-start px-[14px] py-[11px]">{"←  Retour aux dossiers"}</Bouton>
      <header className="flex items-center gap-4">
        <Avatar nom={D.prenom} taille={76} />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <h1 className="titre text-[30px]/[33px] lg:text-[46px]/[49px]">
            {D.prenom} {D.nom}
          </h1>
          <p className="text-[14px]/[20px] font-medium text-doux">{D.recu}</p>
          <Etiquette ton="sable">À valider</Etiquette>
        </div>
      </header>
      <div className="grid gap-3 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-3">
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Informations</h2>
            <dl className="flex flex-col">
              {D.infos.map((i) => (
                <div key={i.nom} className="flex flex-col gap-px border-t border-ligne py-[11px] first:border-t-0 first:pt-0 last:pb-0 lg:flex-row lg:gap-4">
                  <dt className="text-[14px]/[20px] text-doux lg:w-[180px] lg:shrink-0">{i.nom}</dt>
                  <dd className="text-[15px]/[20px] font-semibold">{i.valeur}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Description</h2>
            <p className="text-[15px]/[23px]">{D.description}</p>
          </section>
          <section className={CARTE}>
            <h2 className={TITRE_CARTE}>Diplômes scannés</h2>
            <ul className="flex flex-col">
              {D.diplomes.map((d) => (
                <li key={d.nom} className="flex items-center gap-3 border-t border-ligne py-3 first:border-t-0 first:pt-0 last:pb-0">
                  <Icone nom="document" className="text-corail" />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="text-[15px]/[20px] font-semibold">{d.nom}</span>
                    <span className="text-[13px]/[18px] text-doux">{d.taille}</span>
                  </span>
                  <ActionAVenir style="carre" className="px-[15px] py-[10px]" message="Le diplôme s’ouvrira ici.">Ouvrir</ActionAVenir>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <DecisionDossier prenom={D.prenom} email={D.email} />
      </div>
    </CadreEspace>
  );
}
