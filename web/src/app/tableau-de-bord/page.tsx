import type { Metadata } from "next";
import Link from "next/link";
import { ActionAVenir } from "@/components/ActionAVenir";
import { Bouton, Etiquette, Portrait, classesEtiquette } from "@/components/ui";
import { lireEspaceEtudiant } from "@/lib/api";
import { dateMoyenne } from "@/lib/format";

export const metadata: Metadata = { title: "Tableau de bord" };

const MENU = [
  { href: "/tableau-de-bord", nom: "Vue d’ensemble" },
  { href: "/tableau-de-bord#seances", nom: "Mes séances" },
  { href: "/messages", nom: "Messages" },
  { href: "/tableau-de-bord#factures", nom: "Mes factures" },
  { href: "/loisirs", nom: "Loisirs" },
];
const RACCOURCIS = [
  { href: "#seances", nom: "Mes séances" },
  { href: "/messages", nom: "Messages" },
  { href: "#factures", nom: "Factures" },
];
const CARTE = "flex flex-col gap-[11px] rounded-[16px] border border-ligne bg-white p-[17px]";
const LARGE = "px-[15px] py-[11px] max-lg:justify-center lg:self-start";

export default async function PageTableauDeBord() {
  const { prenom, seance, conversation, facture } = await lireEspaceEtudiant();
  const indicateurs = [
    { n: 1, nom: "Séance à venir" },
    { n: conversation.nonLus, nom: "Message non lu" },
    { n: 1, nom: "Facture disponible" },
  ];
  return (
    <div className="contenu flex items-start gap-[19px] py-[22px] lg:py-[30px]">
      <nav aria-label="Mon espace" className="hidden w-[220px] shrink-0 flex-col gap-[7px] rounded-[16px] border border-ligne bg-white p-[14px] lg:flex">
        <span className="text-[11px]/[15px] font-bold text-doux">MON ESPACE</span>
        {MENU.map((l, i) => (
          <Link
            key={l.nom}
            href={l.href}
            aria-current={i === 0 ? "page" : undefined}
            className={`rounded-[9px] px-3 py-[10px] text-[14px]/[19px] font-semibold ${i === 0 ? "bg-rose" : "hover:bg-page"}`}
          >
            {l.nom}
          </Link>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col gap-[14px]">
        <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
          <Etiquette ton="sable" taille="px-[10px] py-[5px]">TON ESPACE ÉTUDIANT</Etiquette>
          <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Bonjour, {prenom} !</h1>
          <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">
            Retrouve tes séances, tes échanges et tes factures au même endroit.
          </p>
        </section>

        <nav aria-label="Accès rapides" className="flex gap-[6px] lg:hidden">
          {RACCOURCIS.map((r) => (
            <Link key={r.nom} href={r.href} className={classesEtiquette("contour", "px-[10px] py-[5px]")}>
              {r.nom}
            </Link>
          ))}
        </nav>

        <ul className="grid gap-2 lg:grid-cols-3">
          {indicateurs.map((i) => (
            <li key={i.nom} className="flex items-center gap-2 rounded-[12px] border border-ligne bg-white p-3">
              <span className="text-[21px]/[28px] font-bold">{i.n}</span>
              <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
            </li>
          ))}
        </ul>

        <div className="grid gap-3 lg:grid-cols-2">
          <section id="seances" className={CARTE}>
            <h2 className="text-[20px]/[27px] font-bold">Prochaine séance</h2>
            <div className="flex items-center gap-[10px]">
              <Portrait src={seance.mentor.photo} nom={seance.mentor.nom} taille={43} />
              <div className="flex flex-1 flex-col gap-[2px]">
                <p className="text-[16px]/[22px] font-bold">
                  {seance.titre} avec {seance.mentor.prenom}
                </p>
                <p className="text-[13px]/[18px] font-medium text-doux">
                  {dateMoyenne(seance.date)} · {seance.debut}–{seance.fin}
                </p>
              </div>
            </div>
            <Etiquette taille="px-[10px] py-[5px]">{seance.statut}</Etiquette>
            <Bouton href={`/reservation?mentor=${seance.mentor.slug}`} className={LARGE}>
              {"Voir ma séance  →"}
            </Bouton>
          </section>
          <section className={CARTE}>
            <h2 className="text-[20px]/[27px] font-bold">Messages</h2>
            <p className="text-[15px]/[20px] font-bold">{conversation.mentor.nom}</p>
            <p className="text-[14px]/[19px] text-doux">{conversation.messages[0].texte}</p>
            <Bouton href="/messages" style="carre" className={LARGE}>
              {"Ouvrir les messages  →"}
            </Bouton>
          </section>
        </div>

        <section id="factures" className={CARTE}>
          <h2 className="text-[20px]/[27px] font-bold">Facturation</h2>
          <div className="flex flex-col gap-[11px] lg:flex-row lg:items-center">
            <div className="flex flex-1 flex-col gap-[2px]">
              <p className="text-[15px]/[20px] font-semibold">
                {facture.numero} · {facture.objet}
              </p>
              <p className="text-[13px]/[18px] font-medium text-doux">
                {facture.montant} DH · {facture.statut}
              </p>
            </div>
            <ActionAVenir style="carre" className="px-[15px] py-[11px] max-lg:justify-center" message="Bientôt disponible.">
              Télécharger la facture
            </ActionAVenir>
          </div>
        </section>
      </div>
    </div>
  );
}
