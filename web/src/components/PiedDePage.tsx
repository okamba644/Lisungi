"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Trajet } from "./Icones";
import { ChoixLangue } from "./Traduction";

const LIENS = [
  { href: "/mentors", nom: "Mentors" },
  { href: "/loisirs", nom: "Loisirs" },
  { href: "/connexion", nom: "Mon espace" },
];

type Billet = { arrivee: string; depart?: string; avance: number; mot: string; bouton?: string; lien?: string };

/** Le billet suit la personne : l’avion avance et le message change selon la page. Première règle trouvée. */
const BILLETS: [RegExp, Billet][] = [
  [/^\/mentors\/profil/, { arrivee: "Ta séance", avance: 0.4, mot: "Ne voyage pas seul.", bouton: "Voir tous les mentors", lien: "/mentors" }],
  [/^\/mentors\/[^/]+/, { arrivee: "Ta séance", avance: 0.75, mot: "Plus qu’un créneau à choisir.", bouton: "Choisir mon créneau", lien: "#reserver" }],
  [/^\/mentors/, { arrivee: "Ton mentor", avance: 0.55, mot: "Tu y es presque.", bouton: "Choisir mon mentor", lien: "#annuaire" }],
  [/^\/reservation/, { arrivee: "Ta séance", avance: 1, mot: "Dernière étape avant ta séance.", bouton: "Payer ma séance", lien: "#paiement" }],
  [/^\/loisirs/, { arrivee: "Ton diplôme", avance: 0.35, mot: "Il faut aussi s’amuser !", bouton: "Voir les loisirs", lien: "/loisirs" }],
  [/^\/inscription\/mentor\/verification/, { depart: "Toi", arrivee: "Leur diplôme", avance: 0.6, mot: "Tu y es presque." }],
  [/^\/inscription\/mentor\/dossier/, { depart: "Toi", arrivee: "Leur diplôme", avance: 0.35, mot: "Encore ton dossier et c’est bon." }],
  [/^\/inscription\/mentor/, { depart: "Toi", arrivee: "Leur diplôme", avance: 0.15, mot: "Des étudiants ont besoin de toi." }],
  [/^\/inscription\/profil/, { arrivee: "Ton mentor", avance: 0.4, mot: "Ton compte est presque prêt." }],
  [/^\/inscription/, { arrivee: "Ton mentor", avance: 0.2, mot: "Le voyage commence ici." }],
  [/^\/(tableau-de-bord|espace-etudiant|messages)/, { arrivee: "Ton diplôme", avance: 0.65, mot: "Continue, tu avances bien.", bouton: "Trouver un autre mentor", lien: "/mentors" }],
  [/^\/espace-mentor/, { depart: "Toi", arrivee: "Leur diplôme", avance: 0.75, mot: "Tu leur ouvres la route.", bouton: "Créer une offre", lien: "/espace-mentor/proposer" }],
  [/^\/admin/, { arrivee: "Leur diplôme", depart: "Lisungi", avance: 0.75, mot: "Fais grandir l’équipe.", bouton: "Voir les dossiers", lien: "/admin/mentors" }],
];
const BILLET: Billet = { arrivee: "Ton diplôme", avance: 0.5, mot: "Ne voyage pas seul.", bouton: "Trouver un mentor", lien: "/mentors" };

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
  const chemin = usePathname();
  const b = BILLETS.find(([regle]) => regle.test(chemin))?.[1] ?? BILLET;
  return (
    <footer className="bg-saumon">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-7 lg:px-[72px] lg:py-[60px]">
        <div className="billet flex flex-col overflow-hidden rounded-[24px] bg-white lg:flex-row lg:rounded-[32px]">
          <div className="flex flex-1 flex-col gap-[22px] px-6 py-7 lg:gap-8 lg:px-11 lg:py-10">
            <div className="flex flex-col gap-1 text-[15px]/[18px] lg:flex-row lg:justify-between lg:gap-3">
              <span className="font-semibold">Carte d’embarquement Lisungi</span>
              <span className="text-doux lg:font-semibold lg:text-prune">L’entraide étudiante sans frontières</span>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <Etape legende="Départ" lieu={b.depart ?? "Chez toi"} />
              <Trajet large={300} avance={b.avance} className="lg:hidden" />
              <Trajet large={240} avance={b.avance} className="hidden xl:block" />
              <Etape legende="Arrivée" lieu={b.arrivee} />
            </div>
            <nav aria-label="Explorer Lisungi" className="flex flex-wrap gap-x-[18px] gap-y-[22px] text-[15px]/[18px] font-semibold lg:gap-x-8">
              {LIENS.map((l) => (
                <Link key={l.href} href={l.href} className="hover:underline">
                  {l.nom}
                </Link>
              ))}
              <ChoixLangue />
              <span className="w-full text-[14px]/[17px] font-normal text-doux lg:w-auto lg:text-[15px]/[18px]">
                © Lisungi · Maroc
              </span>
            </nav>
          </div>
          <div className="pointille-haut lg:pointille-gauche flex flex-col gap-[22px] bg-prune px-6 pt-[31px] pb-7 text-white lg:w-[320px] lg:justify-between lg:gap-6 lg:py-10 lg:pr-9 lg:pl-[39px]">
            <p className="titre text-[28px]/[29px] lg:text-[32px]/[34px]">{b.mot}</p>
            {b.lien && <Link
              href={b.lien}
              className="rounded-full bg-white px-5 py-4 text-center text-[16px]/[19px] font-semibold text-prune transition-colors hover:bg-rose"
            >
              {b.bouton}
            </Link>}
          </div>
        </div>
      </div>
    </footer>
  );
}
