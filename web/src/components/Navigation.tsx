"use client";

import Image from "@/components/Image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NOTIFICATIONS, compteDeDemo } from "@/lib/demo-espaces";
import { SERVEUR, versCompte } from "@/lib/serveur";
import { Icone } from "./Icones";
import { MenuCompte } from "./MenuCompte";
import { Notifications } from "./Notifications";
import { useSession } from "./Session";

const LIENS = [
  { href: "/", nom: "Accueil", actif: (p: string) => p === "/" },
  { href: "/mentors", nom: "Mentors", actif: (p: string) => /^\/(mentors|reservation)/.test(p) },
  { href: "/loisirs", nom: "Loisirs", actif: (p: string) => p.startsWith("/loisirs") },
  { href: "/qui-sommes-nous", nom: "Qui sommes-nous", actif: (p: string) => p.startsWith("/qui-sommes-nous") },
  { href: "/contact", nom: "Contact", actif: (p: string) => p.startsWith("/contact") },
];

const DANS_ESPACE = /^\/(tableau-de-bord|messages|espace|admin|parametres|inscription\/mentor\/verification)/;

export function Navigation() {
  const chemin = usePathname();
  const { compte: reel } = useSession();
  // Un futur mentor qui n’a pas encore envoyé son dossier n’est pas montré comme connecté.
  const compte = SERVEUR ? (reel && (reel.role !== "mentor" || reel.statut) ? versCompte(reel) : undefined) : compteDeDemo(chemin);
  // Le tableau de bord n’existe que pour une personne connectée. Sur mobile, il est dans le menu du compte.
  const liens = compte
    ? [...LIENS, { href: compte.espace, nom: "Tableau de bord", actif: (p: string) => DANS_ESPACE.test(p) }]
    : LIENS;
  return (
    <header className="bg-page">
      <div className="contenu flex flex-col gap-[7px] py-3">
        <div className="relative flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-[9px]">
            <Image src="/images/logo-lisungi.svg" alt="" width={38} height={38} priority />
            <span className="titre text-[25px]/[34px]">Lisungi</span>
          </Link>
          <nav aria-label="Navigation principale" className="hidden gap-6 lg:flex xl:gap-7">
            {liens.map((l) => {
              const actif = l.actif(chemin);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={actif ? "page" : undefined}
                  className={`text-[14px]/[19px] hover:text-prune ${actif ? "font-bold" : "font-medium text-doux"}`}
                >
                  {l.nom}
                </Link>
              );
            })}
          </nav>
          {compte ? (
            <div className="flex items-center gap-2">
              <Notifications key={`avis-${compte.espace}-${compte.avis?.map((a) => `${a.quand}${a.nouveau}`).join()}`} depart={compte.avis ?? NOTIFICATIONS[compte.role]} />
              <MenuCompte key={compte.espace} compte={compte} />
            </div>
          ) : (
            <Link
              href="/connexion"
              className="flex items-center gap-[9px] rounded-full bg-prune px-4 py-[11px] text-[14px]/[19px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              Mon espace
              <Icone nom="fleche" className="hidden lg:block" />
            </Link>
          )}
        </div>
        <nav aria-label="Navigation mobile" className="flex items-center justify-between overflow-x-auto lg:hidden">
          {LIENS.map((l) => {
            const actif = l.actif(chemin);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={`shrink-0 rounded-[7px] p-1 text-[12px]/[16px] max-[379px]:px-0 ${actif ? "font-bold" : "font-semibold"} ${actif && l.href !== "/" ? "bg-rose" : ""}`}
              >
                {l.nom}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
