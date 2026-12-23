import Link from "next/link";
import type { ReactNode } from "react";
import { Portrait, classesEtiquette } from "./ui";

export type LienEspace = { href: string; nom: string; compte?: number };

export const MENU_ETUDIANT: LienEspace[] = [
  { href: "/tableau-de-bord", nom: "Vue d’ensemble" },
  { href: "/tableau-de-bord#cours", nom: "Mes cours" },
  { href: "/espace-etudiant/messages", nom: "Messages", compte: 2 },
  { href: "/tableau-de-bord#factures", nom: "Mes factures" },
  { href: "/loisirs", nom: "Loisirs" },
];
export const MENU_MENTOR: LienEspace[] = [
  { href: "/espace-mentor", nom: "Vue d’ensemble" },
  { href: "/espace-mentor#demandes", nom: "Demandes", compte: 2 },
  { href: "/espace-mentor/messages", nom: "Messages", compte: 2 },
  { href: "/espace-mentor#seances", nom: "Mes séances" },
  { href: "/espace-mentor#creneaux", nom: "Mes créneaux" },
  { href: "/espace-mentor#offres", nom: "Mes offres" },
  { href: "/mentors/grace-caleb-okamba", nom: "Mon profil public" },
];
export const MENU_ADMIN: LienEspace[] = [
  { href: "/admin", nom: "Résumé" },
  { href: "/admin/mentors", nom: "Mentors", compte: 2 },
  { href: "/admin#etudiants", nom: "Étudiants" },
  { href: "/admin#seances", nom: "Séances" },
  { href: "/admin#paiements", nom: "Paiements" },
];

export const CARTE = "flex min-w-0 flex-col gap-[11px] rounded-[16px] border border-ligne bg-white p-[17px]";
export const TITRE_CARTE = "text-[20px]/[27px] font-bold";

export function Pastille({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-corail px-[5px] text-[11px]/[15px] font-bold text-white">
      {children}
    </span>
  );
}

/** Photo, ou initiale quand la personne n'en a pas. */
export function Avatar({ nom, photo, taille = 44, enLigne }: { nom: string; photo?: string; taille?: number; enLigne?: boolean }) {
  return (
    <span className="relative shrink-0">
      {photo ? (
        <Portrait src={photo} nom={nom} taille={taille} />
      ) : (
        <span aria-hidden className="titre flex items-center justify-center rounded-full bg-prune text-white" style={{ width: taille, height: taille, fontSize: taille * 0.42 }}>
          {nom[0]}
        </span>
      )}
      {enLigne && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-corail" title="En ligne" />}
    </span>
  );
}

/** Menu à gauche sur ordinateur, rangée défilante sur mobile. */
export function CadreEspace({ titre, menu, actif, children }: { titre: string; menu: LienEspace[]; actif: string; children: ReactNode }) {
  return (
    <div className="contenu flex flex-col gap-[14px] py-[22px] lg:flex-row lg:items-start lg:gap-[19px] lg:py-[30px]">
      <nav aria-label={titre} className="hidden w-[220px] shrink-0 flex-col gap-[7px] rounded-[16px] border border-ligne bg-white p-[14px] lg:flex">
        <span className="text-[11px]/[15px] font-bold text-doux">{titre.toUpperCase()}</span>
        {menu.map((l) => (
          <Link key={l.nom} href={l.href} aria-current={l.nom === actif ? "page" : undefined} className={`flex items-center justify-between rounded-[9px] px-3 py-[10px] text-[14px]/[19px] font-semibold ${l.nom === actif ? "bg-rose" : "hover:bg-page"}`}>
            {l.nom}
            {l.compte ? <Pastille>{l.compte}</Pastille> : null}
          </Link>
        ))}
      </nav>
      <nav aria-label={titre} className="-mx-5 flex gap-[6px] overflow-x-auto px-5 [scrollbar-width:none] lg:hidden">
        {menu.map((l) => (
          <Link key={l.nom} href={l.href} className={`gap-[6px] ${classesEtiquette(l.nom === actif ? "plein" : "contour", "px-[12px] py-[7px]")}`}>
            {l.nom}
            {l.compte && l.nom !== actif ? <Pastille>{l.compte}</Pastille> : null}
          </Link>
        ))}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col gap-[14px]">{children}</div>
    </div>
  );
}
