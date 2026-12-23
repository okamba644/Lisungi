"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone } from "./Icones";

const LIENS = [
  { href: "/", nom: "Accueil", actif: (p: string) => p === "/" },
  { href: "/mentors", nom: "Mentors", actif: (p: string) => /^\/(mentors|reservation)/.test(p) },
  { href: "/loisirs", nom: "Loisirs", actif: (p: string) => p.startsWith("/loisirs") },
  { href: "/tableau-de-bord", nom: "Tableau de bord", actif: (p: string) => /^\/(tableau-de-bord|messages|proposer|espace|admin)/.test(p) },
];

export function Navigation() {
  const chemin = usePathname();
  return (
    <header className="bg-page">
      <div className="contenu flex flex-col gap-[7px] py-3">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-[9px]">
            <Image src="/images/logo-lisungi.svg" alt="" width={38} height={38} priority />
            <span className="titre text-[25px]/[34px]">Lisungi</span>
          </Link>
          <nav aria-label="Navigation principale" className="hidden gap-7 lg:flex">
            {LIENS.map((l) => {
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
          <Link
            href="/tableau-de-bord"
            className="flex items-center gap-[9px] rounded-full bg-prune px-4 py-[11px] text-[14px]/[19px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            Mon espace
            <Icone nom="fleche" className="hidden lg:block" />
          </Link>
        </div>
        <nav aria-label="Navigation mobile" className="flex items-center justify-between gap-[10px] lg:hidden">
          {LIENS.map((l) => {
            const actif = l.actif(chemin);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={actif ? "page" : undefined}
                className={`rounded-[7px] p-1 text-[12px]/[16px] ${actif ? "font-bold" : "font-semibold"} ${actif && l.href !== "/" ? "bg-rose" : ""}`}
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
