import type { Metadata } from "next";
import Image from "@/components/Image";
import { notFound } from "next/navigation";
import { ActionAVenir } from "@/components/ActionAVenir";
import { Bouton, EnTetePage, Etiquette } from "@/components/ui";
import { listerActivites, trouverActivite } from "@/lib/api";
import { LoisirsReel } from "@/components/LoisirsReel";
import { dateCourte } from "@/lib/format";
import { SERVEUR } from "@/lib/serveur";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Les vraies activités s’ouvrent sur le profil du mentor : ici, une seule page qui renvoie au catalogue.
  if (SERVEUR) return [{ slug: "activite" }];
  return (await listerActivites()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (SERVEUR) return { title: "Loisirs & langues" };
  const a = await trouverActivite((await params).slug);
  return { title: a?.nom, description: a?.resume };
}

function Info({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[13px]/[18px] font-semibold">{nom}</dt>
      <dd className="rounded-[8px] bg-page p-[10px] text-[14px]/[19px] font-medium">{valeur}</dd>
    </div>
  );
}

export default async function PageActivite({ params }: Props) {
  if (SERVEUR) return <div className="contenu py-10"><LoisirsReel /></div>;
  const a = await trouverActivite((await params).slug);
  if (!a) notFound();
  return (
    <div className="contenu flex flex-col gap-[15px] py-[22px] lg:py-[29px]">
      <Bouton href="/loisirs" style="carre" className="self-start p-[11px]">
        {"←  Retour aux loisirs"}
      </Bouton>
      <EnTetePage
        etiquette={`LOISIRS · ${a.categorie.toUpperCase()}`}
        taille="p-[7px]"
        titre={`${a.nom}.`}
        intro={a.intro}
        classeTitre="text-[36px]/[37px] lg:text-[53px]/[55px]"
        classeIntro="text-[16px]/[22px]"
      />
      <div className="flex flex-col gap-[13px] lg:flex-row lg:items-start">
        <section className="flex min-w-0 flex-1 flex-col gap-[13px] rounded-[16px] border border-ligne bg-white p-[17px]">
          <div className="relative h-[160px] overflow-hidden rounded-[11px] lg:h-[250px]">
            <Image src={a.photo} alt="" fill priority className="object-cover" />
          </div>
          <h2 className="titre text-[22px]/[30px]">Ce que tu vas pratiquer</h2>
          <p className="text-[15px]/[20px] text-doux">{a.programme}</p>
        </section>
        <section className="flex flex-col gap-3 rounded-[16px] border border-ligne bg-white p-[17px] lg:w-[400px] lg:shrink-0">
          <Etiquette ton="sable" taille="p-[7px]">{`${a.niveau} · ${a.lieu}`.toUpperCase()}</Etiquette>
          <p className="titre text-[25px]/[34px]">{a.tarif} DH / heure</p>
          <dl className="flex flex-col gap-3">
            <Info nom="Prochain créneau" valeur={`${dateCourte(a.creneau.date)} · ${a.creneau.heure}`} />
            <Info nom="Durée" valeur="1 heure · Heure du Maroc" />
          </dl>
          <ActionAVenir className="self-start p-[11px]" message="Créneau choisi.">
            {"Choisir ce créneau  →"}
          </ActionAVenir>
        </section>
      </div>
    </div>
  );
}
