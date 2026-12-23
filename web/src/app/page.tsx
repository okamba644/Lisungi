import Image from "@/components/Image";
import type { CSSProperties } from "react";
import { Icone } from "@/components/Icones";
import { Bouton } from "@/components/ui";

const ETAPES = [
  { titre: "Trouve ton mentor", texte: "Filtre par pays, ville, filière ou type d’aide." },
  { titre: "Choisis un créneau", texte: "Consulte les disponibilités et le tarif horaire de chaque mentor." },
  { titre: "Commence ta séance", texte: "Retrouve ta réservation et les informations de la séance dans ton espace." },
];

export default function Accueil() {
  return (
    <>
      <section className="contenu flex flex-col gap-[26px] py-[19px] lg:flex-row lg:items-center lg:gap-[52px] lg:py-[45px]">
        <div className="flex flex-col gap-[14px] lg:min-w-0 lg:flex-1 lg:gap-[21px]">
          <h1 className="entree titre text-[56px]/[0.98] tracking-[-0.03em] lg:text-[min(98px,6.81vw)]/[0.98]">
            Étudier loin. Avancer ensemble.
          </h1>
          <p style={{ "--rang": 1 } as CSSProperties} className="entree text-[16px]/[22px] text-doux lg:text-[18px]/[24px]">
            Tu arrives au Maroc pour tes études ? Trouve des étudiants expérimentés et des diplômés qui peuvent te
            conseiller ou t’aider dans tes cours.
          </p>
          <Bouton
            href="/mentors"
            className="justify-center px-6 py-4 text-[16px]/[19px]! lg:self-start lg:px-8 lg:py-[19px] lg:text-[18px]/[19px]!"
          >
            Trouver un mentor
            <Icone nom="fleche" />
          </Bouton>
        </div>
        <div style={{ "--rang": 2 } as CSSProperties} className="entree relative h-[300px] overflow-hidden rounded-[24px] lg:h-[474px] lg:w-[46.3%] lg:max-w-[600px] lg:rounded-[32px]">
          <Image
            src="/images/accueil-etudiants.webp"
            alt="Trois étudiants travaillent ensemble autour d’un ordinateur"
            fill
            priority
            className="object-cover"
          />
        </div>
      </section>

      <section className="contenu flex flex-col gap-[22px] pt-[38px] pb-12 lg:pt-[60px] lg:pb-24">
        <h2 className="titre text-[32px]/[37px] lg:text-[50px]/[54px]">Comment ça marche ?</h2>
        <ol className="grid gap-3 lg:grid-cols-3">
          {ETAPES.map((e) => (
            <li key={e.titre} className="flex flex-col gap-[9px] rounded-[20px] border border-ligne bg-white p-[18px]">
              <h3 className="text-[20px]/[27px] font-bold">{e.titre}</h3>
              <p className="text-[14px]/[19px] text-doux">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
