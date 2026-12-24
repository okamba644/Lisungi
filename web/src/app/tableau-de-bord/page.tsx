import type { Metadata } from "next";
import { AccueilReel } from "@/components/AccueilReel";
import { SERVEUR } from "@/lib/serveur";
import Link from "next/link";
import { ActionAVenir } from "@/components/ActionAVenir";
import { Avatar, CARTE, CadreEspace, MENU_ETUDIANT, Pastille, TITRE_CARTE } from "@/components/Espace";
import { Bouton, Etiquette } from "@/components/ui";
import { lireEspaceEtudiant } from "@/lib/api";
import { COURS_ETUDIANT, FILS_ETUDIANT } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Tableau de bord" };

/** Espace étudiant : ses cours en ce moment et le résumé de ses conversations. */
export default async function PageTableauDeBord() {
  if (SERVEUR) return <AccueilReel role="etudiant" />;
  const { prenom, facture } = await lireEspaceEtudiant();
  const nonLus = FILS_ETUDIANT.reduce((n, f) => n + f.nonLus, 0);
  const indicateurs = [
    { n: COURS_ETUDIANT.length, nom: "Cours en ce moment" },
    { n: nonLus, nom: "Messages non lus" },
    { n: 1, nom: "Facture à payer" },
  ];
  return (
    <CadreEspace titre="Espace étudiant" menu={MENU_ETUDIANT} actif="Vue d’ensemble">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">TON ESPACE ÉTUDIANT</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Bonjour, {prenom} !</h1>
        <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">
          Voici tes cours en ce moment et tes dernières conversations.
        </p>
      </section>

      <ul className="grid gap-2 lg:grid-cols-3">
        {indicateurs.map((i) => (
          <li key={i.nom} className="flex items-center gap-2 rounded-[12px] border border-ligne bg-white p-3">
            <span className="text-[21px]/[28px] font-bold">{i.n}</span>
            <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
          </li>
        ))}
      </ul>

      <section id="cours" className={CARTE}>
        <h2 className={TITRE_CARTE}>Mes cours en ce moment</h2>
        <ul className="flex flex-col">
          {COURS_ETUDIANT.map((c) => (
            <li key={c.nom} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
              <div className="flex flex-1 items-center gap-3">
                <Avatar nom={c.mentor} photo={c.photo} taille={52} />
                <div className="flex flex-col gap-[2px]">
                  <p className="text-[16px]/[22px] font-bold">{c.nom}</p>
                  <p className="text-[14px]/[19px] text-doux">{`avec ${c.mentor}`}</p>
                  <p className="text-[13px]/[18px] font-semibold text-doux">{`Prochaine séance : ${c.quand}`}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Etiquette ton={c.statut === "Confirmée" ? "rose" : "sable"}>{c.statut}</Etiquette>
                <Bouton href={c.lien} style="carre" className="px-[15px] py-[11px]">
                  {"Voir  →"}
                </Bouton>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="messages" className={CARTE}>
        <h2 className={TITRE_CARTE}>Mes conversations</h2>
        <ul className="flex flex-col">
          {FILS_ETUDIANT.map((f) => {
            const dernier = f.messages[f.messages.length - 1];
            return (
              <li key={f.id}>
                <Link href="/espace-etudiant/messages" className="-mx-2 flex items-center gap-3 rounded-[12px] px-2 py-[10px] hover:bg-page">
                  <Avatar nom={f.nom} photo={f.photo} enLigne={f.enLigne} />
                  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="text-[15px]/[20px] font-bold">{f.nom}</span>
                    <span className={`truncate text-[14px]/[19px] ${f.nonLus ? "font-semibold" : "text-doux"}`}>
                      {`${dernier.moi ? "Toi : " : ""}${dernier.texte}`}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-[12px]/[16px] text-doux">{f.heure}</span>
                    {f.nonLus ? <Pastille>{f.nonLus}</Pastille> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Bouton href="/espace-etudiant/messages" className="self-start px-[15px] py-[11px] max-lg:self-stretch max-lg:justify-center">
          {"Ouvrir les messages  →"}
        </Bouton>
      </section>

      <section id="factures" className={CARTE}>
        <h2 className={TITRE_CARTE}>Facturation</h2>
        <div className="flex items-center justify-between gap-3 rounded-[12px] bg-sable p-[14px]">
          <div className="flex flex-col gap-[2px]">
            <p className="text-[15px]/[20px] font-semibold">LIS-2027-002 · Algorithmique et Python</p>
            <p className="text-[13px]/[18px] font-medium text-brique">100 DH · Non payée</p>
          </div>
          <Bouton href="/reservation?mentor=amina-ilunga" className="px-5 py-[11px]">Payer</Bouton>
        </div>
        <div className="flex flex-col gap-[11px] lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-[2px]">
            <p className="text-[15px]/[20px] font-semibold">
              {facture.numero} · {facture.objet}
            </p>
            <p className="text-[13px]/[18px] font-medium text-doux">
              {facture.montant} DH · {facture.statut}
            </p>
          </div>
          <ActionAVenir style="carre" className="px-[15px] py-[11px] max-lg:justify-center" message="La facture se téléchargera ici.">
            Télécharger la facture
          </ActionAVenir>
        </div>
      </section>
    </CadreEspace>
  );
}
