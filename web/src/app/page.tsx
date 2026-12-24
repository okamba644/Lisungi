import type { CSSProperties } from "react";
import { PAYS } from "@/components/Acces";
import { Apparait, Avion, Defile, Mots, Questions, Rideau } from "@/components/Animations";
import { Icone } from "@/components/Icones";
import Image from "@/components/Image";
import { Bouton } from "@/components/ui";

const ETAPES = [
  { titre: "Trouve ton mentor", texte: "Filtre par pays, ville, filière ou type d’aide." },
  { titre: "Choisis un créneau", texte: "Consulte les disponibilités et le tarif horaire de chaque mentor." },
  { titre: "Commence ta séance", texte: "Retrouve ta réservation et les informations de la séance dans ton espace." },
];
const QUESTIONS = [
  { q: "Qui sont les mentors ?", r: "Des étudiants expérimentés et des diplômés qui connaissent le Maroc. L’équipe Lisungi lit chaque dossier avant d’ouvrir un espace mentor." },
  { q: "Combien coûte une séance ?", r: "Chaque mentor choisit son tarif, et peut proposer un cours gratuit. Le prix est toujours affiché avant ta demande." },
  { q: "Comment se passe une séance ?", r: "En ligne ou en présentiel, selon le cours. Tu choisis un jour et une heure, le mentor confirme, puis vous vous écrivez dans la messagerie." },
  { q: "Et si je veux aider ?", r: "Crée un compte mentor et envoie ton dossier. Quand il est accepté, tu proposes tes cours et tes horaires." },
];
const rang = (n: number) => ({ "--rang": n }) as CSSProperties;

export default function Accueil() {
  return (
    <>
      <Rideau />
      <div className="accueil">
        <section className="contenu flex flex-col gap-[26px] py-[19px] lg:flex-row lg:items-center lg:gap-[52px] lg:py-[45px]">
          <div className="flex flex-col gap-[14px] lg:min-w-0 lg:flex-1 lg:gap-[21px]">
            <h1 className="titre text-[56px]/[0.98] tracking-[-0.03em] lg:text-[min(98px,6.81vw)]/[0.98]">
              <Mots>Étudier loin. Avancer ensemble.</Mots>
            </h1>
            <p style={rang(1)} className="suit text-[16px]/[22px] text-doux lg:text-[18px]/[24px]">
              Tu arrives au Maroc pour tes études ? Trouve des étudiants expérimentés et des diplômés qui peuvent te
              conseiller ou t’aider dans tes cours.
            </p>
            <div style={rang(2)} className="suit flex flex-col lg:self-start">
              <Bouton href="/mentors" className="group justify-center px-6 py-4 text-[16px]/[19px]! lg:px-8 lg:py-[19px] lg:text-[18px]/[19px]!">
                Trouver un mentor
                <Icone nom="fleche" className="transition-transform duration-300 group-hover:translate-x-[6px]" />
              </Bouton>
            </div>
          </div>
          <div className="relative lg:w-[46.3%] lg:max-w-[600px]">
            <div className="photo-ouvre relative h-[300px] overflow-hidden rounded-[24px] lg:h-[474px] lg:rounded-[32px]">
              <Image
                src="/images/accueil-etudiants.webp"
                alt="Trois étudiants travaillent ensemble autour d’un ordinateur"
                fill
                priority
                className="photo-vit object-cover"
              />
            </div>
            <span style={rang(0)} className="bulle absolute -top-3 left-4 rounded-full rounded-bl-[6px] bg-white px-4 py-[10px] text-[15px]/[20px] font-bold shadow-[0_14px_30px_-10px_rgb(59_18_53/0.45)] lg:-left-6 lg:top-10 lg:px-5 lg:py-3 lg:text-[17px]/[22px]">Bienvenue au Maroc !</span>
            <span style={rang(1)} className="bulle absolute right-3 -bottom-4 flex items-center gap-2 rounded-full bg-corail px-4 py-[10px] text-[15px]/[20px] font-bold text-white shadow-[0_14px_30px_-10px_rgb(59_18_53/0.45)] lg:-right-4 lg:bottom-12 lg:px-5 lg:py-3 lg:text-[17px]/[22px]">
              <Icone nom="valide" />
              Séance confirmée
            </span>
          </div>
        </section>
      </div>

      <div className="mt-8 lg:mt-6"><Defile mots={PAYS} /></div>

      <section className="contenu flex flex-col gap-[26px] pt-[46px] pb-10 lg:gap-9 lg:pt-[84px] lg:pb-20">
        <Apparait><h2 className="titre text-[32px]/[37px] lg:text-[50px]/[54px]">Comment ça marche ?</h2></Apparait>
        <Apparait className="relative max-lg:hidden">
          <div className="relative h-[34px] text-corail">
            <span className="trait absolute inset-x-0 top-1/2 border-t-[3px] border-dotted border-saumon" />
            <Avion className="vole absolute top-0 left-[calc(100%-34px)]" />
          </div>
        </Apparait>
        <ol className="grid gap-3 lg:grid-cols-3 lg:gap-4">
          {ETAPES.map((e, i) => (
            <li key={e.titre}>
              <Apparait n={i} className="h-full">
                <div className="group flex h-full flex-col gap-3 rounded-[24px] border border-ligne bg-white p-6 transition duration-300 hover:border-saumon hover:shadow-[0_20px_40px_-20px_rgb(59_18_53/0.4)] motion-safe:hover:-translate-y-2 lg:p-8">
                  <span className="titre flex size-14 items-center justify-center rounded-full bg-sable text-[26px]/[26px] text-brique transition duration-300 group-hover:bg-corail group-hover:text-white motion-safe:group-hover:rotate-[-10deg]">{i + 1}</span>
                  <h3 className="text-[22px]/[28px] font-bold">{e.titre}</h3>
                  <p className="text-[16px]/[24px] text-doux">{e.texte}</p>
                </div>
              </Apparait>
            </li>
          ))}
        </ol>
      </section>

      <section className="contenu grid gap-6 pb-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:pb-28">
        <Apparait de="gauche"><h2 className="titre text-[32px]/[37px] lg:text-[50px]/[54px]">Tes questions, nos réponses.</h2></Apparait>
        <Apparait de="droite"><Questions liste={QUESTIONS} /></Apparait>
      </section>
    </>
  );
}
