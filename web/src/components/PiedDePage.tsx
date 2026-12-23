import Link from "next/link";
import { Trajet } from "./Icones";

const LIENS = [
  { href: "/mentors", nom: "Mentors" },
  { href: "/loisirs", nom: "Loisirs" },
  { href: "/tableau-de-bord", nom: "Mon espace" },
];

function Etape({ legende, lieu }: { legende: string; lieu: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[14px]/[17px] text-doux">{legende}</span>
      <span className="titre text-[42px]/[44px] whitespace-nowrap lg:text-[58px]/[61px]">{lieu}</span>
    </div>
  );
}

/** La « carte d'embarquement » Lisungi. */
export function PiedDePage() {
  return (
    <footer className="bg-saumon">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-7 lg:px-[72px] lg:py-[60px]">
        <div className="flex flex-col overflow-hidden rounded-[24px] bg-white lg:flex-row lg:rounded-[32px]">
          <div className="flex flex-1 flex-col gap-[22px] px-6 py-7 lg:gap-8 lg:px-11 lg:py-10">
            <div className="flex flex-col gap-1 text-[15px]/[18px] lg:flex-row lg:justify-between lg:gap-3">
              <span className="font-semibold">Carte d’embarquement Lisungi</span>
              <span className="text-doux lg:font-semibold lg:text-prune">L’entraide étudiante sans frontières</span>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <Etape legende="Départ" lieu="Chez toi" />
              <Trajet large={300} className="lg:hidden" />
              <Trajet large={240} className="hidden xl:block" />
              <Etape legende="Arrivée" lieu="Ton diplôme" />
            </div>
            <nav aria-label="Explorer Lisungi" className="flex flex-wrap gap-x-[18px] gap-y-[22px] text-[15px]/[18px] font-semibold lg:gap-x-8">
              {LIENS.map((l) => (
                <Link key={l.href} href={l.href} className="hover:underline">
                  {l.nom}
                </Link>
              ))}
              <span className="w-full text-[14px]/[17px] font-normal text-doux lg:w-auto lg:text-[15px]/[18px]">
                © Lisungi · Maroc
              </span>
            </nav>
          </div>
          <div className="pointille-haut lg:pointille-gauche flex flex-col gap-[22px] bg-prune px-6 pt-[31px] pb-7 text-white lg:w-[320px] lg:justify-between lg:gap-6 lg:py-10 lg:pr-9 lg:pl-[39px]">
            <p className="titre text-[28px]/[29px] lg:text-[32px]/[34px]">Ne voyage pas seul.</p>
            <Link
              href="/mentors"
              className="rounded-full bg-white px-5 py-4 text-center text-[16px]/[19px] font-semibold text-prune transition-colors hover:bg-rose"
            >
              Trouver un mentor
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
