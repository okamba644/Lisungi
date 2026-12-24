import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Apparait, Avion, Mots } from "@/components/Animations";
import Image from "@/components/Image";
import { Icone } from "@/components/Icones";
import { Bouton } from "@/components/ui";

export const metadata: Metadata = { title: "Qui sommes-nous" };

const TITRE = "titre text-[32px]/[37px] lg:text-[42px]/[46px]";
const TEXTE = "text-[16px]/[25px] text-doux lg:text-[18px]/[28px]";

const TRAJET = [
  { lieu: "Congo-Brazzaville", texte: "Le point de départ" },
  { lieu: "Lycée au Maroc", texte: "Baccalauréat français" },
  { lieu: "Licence SMI", texte: "Sciences mathématiques et informatique" },
  { lieu: "École d’ingénieurs", texte: "Administration des réseaux" },
  { lieu: "Lisungi", texte: "L’entraide entre étudiants" },
];

export default function Page() {
  return (
    <div className="contenu flex flex-col gap-[38px] py-[22px] lg:gap-[72px] lg:pt-[45px] lg:pb-24">
      <header className="flex flex-col gap-[14px] lg:gap-5">
        <h1 className="titre text-[46px]/[48px] lg:text-[84px]/[84px]"><Mots>Qui sommes-nous ?</Mots></h1>
        <p className="suit max-w-[46ch] text-[18px]/[26px] text-doux lg:text-[24px]/[34px]">
          « Lisungi » veut dire « aide » en lingala. C’est une plateforme d’entraide pour les étudiants africains au Maroc.
        </p>
      </header>

      <div className="grid gap-[30px] lg:grid-cols-2 lg:gap-[72px]">
        <Apparait de="gauche"><section className="flex flex-col gap-3">
          <h2 className={TITRE}>D’où vient le besoin</h2>
          <p className={TEXTE}>
            Quand on arrive au Maroc pour étudier, tout est nouveau en même temps : la ville, les démarches, le rythme des
            cours. Ceux qui sont déjà passés par là ont les réponses, mais on ne sait pas toujours où les trouver.
          </p>
        </section></Apparait>
        <Apparait de="droite" n={1}><section className="flex flex-col gap-3">
          <h2 className={TITRE}>Notre vision</h2>
          <p className={TEXTE}>
            Que chaque étudiant trouve, dès son arrivée, quelqu’un pour le conseiller, l’aider dans ses cours et lui faire
            découvrir autre chose que les études.
          </p>
        </section></Apparait>
      </div>

      <section className="flex flex-col gap-7 lg:gap-9">
        <Apparait><h2 className={TITRE}>Un trajet, puis une idée</h2></Apparait>
        <Apparait>
          <div className="relative">
            <div aria-hidden className="absolute inset-x-0 top-0 h-[34px] text-corail max-lg:hidden">
              <span className="trait absolute inset-x-0 top-1/2 border-t-[3px] border-dotted border-saumon" />
              <Avion className="vole absolute top-0 left-[calc(100%-34px)] z-10" />
            </div>
            <span aria-hidden className="trait-vertical absolute top-2 bottom-8 left-[10px] border-l-[3px] border-dotted border-saumon lg:hidden" />
            <ol className="grid gap-6 lg:grid-cols-5 lg:gap-4 lg:pt-[7px]">
              {TRAJET.map((t, i) => (
                <li key={t.lieu} style={{ "--rang": i } as CSSProperties} className="halte relative flex gap-4 lg:flex-col lg:gap-4">
                  <span className={`relative size-[22px] shrink-0 rounded-full border-4 border-page ${i === TRAJET.length - 1 ? "bg-prune" : "bg-corail"}`} />
                  <span className="flex flex-col gap-1">
                    <strong className="text-[19px]/[24px]">{t.lieu}</strong>
                    <span className="text-[15px]/[21px] text-doux">{t.texte}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Apparait>
      </section>

      <Apparait de="zoom">
      <section className="flex flex-col overflow-hidden rounded-[24px] bg-rose lg:flex-row lg:rounded-[32px]">
        <div className="relative h-[320px] overflow-hidden lg:h-auto lg:w-[420px] lg:shrink-0">
          <Image src="/images/fondateur.webp" alt="Portrait de Grâce Caleb Okamba" fill className="photo-vit object-cover object-top" />
        </div>
        <div className="flex flex-col gap-4 px-5 py-7 lg:gap-5 lg:px-12 lg:py-14">
          <h2 className={TITRE}>D’où est venue l’idée</h2>
          <p className="text-[16px]/[25px] lg:text-[18px]/[28px]">
            Je viens du Congo-Brazzaville. Je suis arrivé au Maroc il y a 7 ans, pour le lycée, et j’y ai obtenu mon baccalauréat français. J’ai ensuite eu ma licence en sciences mathématiques et informatique (SMI). Aujourd’hui, je suis en 5e année d’école d’ingénieurs, spécialité administration des réseaux. J’ai créé Lisungi pour que chaque nouvel étudiant trouve vite quelqu’un sur qui compter.
          </p>
          <p className="flex flex-col">
            <strong className="text-[17px]/[23px]">Grâce Caleb Okamba</strong>
            <span className="text-[14px]/[20px] text-doux">Fondateur de Lisungi</span>
          </p>
          <Bouton href="/mentors" className="group justify-center px-6 py-4 text-[16px]/[19px]! lg:self-start">
            Trouver un mentor
            <Icone nom="fleche" className="transition-transform duration-300 group-hover:translate-x-[6px]" />
          </Bouton>
        </div>
      </section>
      </Apparait>
    </div>
  );
}
