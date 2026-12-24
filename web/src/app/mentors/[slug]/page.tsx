import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icone } from "@/components/Icones";
import { ReserverSeance } from "@/components/ReserverSeance";
import { Bouton, Etiquette, Portrait } from "@/components/ui";
import { MentorReel } from "@/components/MentorReel";
import { listerMentors, trouverMentor } from "@/lib/api";
import { SERVEUR } from "@/lib/serveur";
import { Suspense } from "react";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Avec le serveur, une seule page sert à tous les vrais mentors : /mentors/profil?m=nom
  if (SERVEUR) return [{ slug: "profil" }];
  return (await listerMentors()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (SERVEUR) return { title: "Profil du mentor" };
  const m = await trouverMentor((await params).slug);
  return { title: m?.nom, description: m?.resume };
}

export default async function PageMentor({ params }: Props) {
  if (SERVEUR) return <Suspense><MentorReel /></Suspense>;
  const m = await trouverMentor((await params).slug);
  if (!m) notFound();
  return (
    <div className="contenu pb-[30px] lg:pb-12">
      <div className="py-3 lg:py-5">
        <Bouton href="/mentors" style="contour">
          <Icone nom="retour" />
          Retour aux mentors
        </Bouton>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-[17px]">
          <section className="flex flex-col gap-[15px] rounded-[20px] bg-rose p-[18px] lg:p-7">
            <span className="lg:hidden">
              <Portrait src={m.photo} nom={m.nom} taille={76} />
            </span>
            <span className="hidden lg:block">
              <Portrait src={m.photo} nom={m.nom} taille={96} />
            </span>
            <Etiquette ton="sable">MENTOR · {m.pays.toUpperCase()}</Etiquette>
            <h1 className="titre text-[34px]/[46px] lg:text-[55px]/[57px]">{m.nom}</h1>
            <p className="text-[20px]/[27px] font-semibold">{m.etudes}</p>
            <div className="flex gap-3 text-[13px]/[18px] font-medium text-doux">
              <span className="flex items-center gap-[7px]">
                <Icone nom="lieu" />
                {m.ville}
              </span>
              <span className="flex items-center gap-[7px]">
                <Icone nom="horloge" />
                {m.anneesAuMaroc} ans au Maroc
              </span>
            </div>
          </section>
          <section className="flex flex-col gap-[13px] rounded-[18px] border border-ligne bg-white p-[18px] lg:p-[26px]">
            <h2 className="titre text-[23px]/[31px]">À propos</h2>
            <p className="text-[15px]/[20px] text-doux">{m.aPropos}</p>
            <div className="flex flex-wrap gap-[6px]">
              {m.matieres.map((x) => (
                <Etiquette key={x}>{x}</Etiquette>
              ))}
            </div>
            <Bouton href={`/connexion?mentor=${m.slug}`} style="contour" className="self-start px-4 py-[11px]">
              <Icone nom="message" />
              Contacter {m.prenom}
            </Bouton>
          </section>
        </div>
        <ReserverSeance mentor={m} />
      </div>
    </div>
  );
}
