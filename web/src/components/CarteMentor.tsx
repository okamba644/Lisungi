import { annees, dateCourte } from "@/lib/format";
import type { MentorAnnuaire } from "@/lib/types";
import { Avatar } from "./Espace";
import { Icone } from "./Icones";
import { Bouton, Etiquette } from "./ui";

export function CarteMentor({ mentor: m }: { mentor: MentorAnnuaire }) {
  const prochain = m.creneaux?.[0];
  return (
    <article className="flex flex-col gap-[13px] rounded-[18px] border border-ligne bg-white p-4 transition duration-300 hover:border-saumon hover:shadow-[0_16px_32px_-18px_rgb(59_18_53/0.35)] motion-safe:hover:-translate-y-1 lg:p-[19px]">
      <div className="flex items-center gap-3">
        <Avatar photo={m.photo} nom={m.nom} taille={52} />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px] break-words">
          <h3 className="text-[17px]/[23px] font-bold">{m.nom}</h3>
          <p className="text-[13px]/[18px] font-semibold text-doux">{m.etudes}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-[6px]">
        <Etiquette>{m.pays}</Etiquette>
        <Etiquette ton="sable">{annees(m.anneesAuMaroc)}</Etiquette>
      </div>
      {m.ville && (
        <p className="flex items-center gap-[7px] text-[13px]/[18px] font-medium text-doux">
          <Icone nom="lieu" />
          {m.ville}
        </p>
      )}
      <p className="text-[14px]/[19px] break-words text-doux">{m.resume}</p>
      <hr className="mt-auto border-ligne" />
      <div className="flex items-center justify-between gap-[5px]">
        <div className="flex flex-col gap-px">
          <span className="text-[17px]/[23px] font-bold">{m.tarif === null ? "Bientôt" : m.tarif ? `${m.tarif} DH / h` : "Gratuit"}</span>
          <span className="text-[11px]/[15px] font-medium text-doux">
            {prochain ? `${dateCourte(prochain.date)} · ${prochain.heures[0]}` : m.tarif === null ? "Il prépare ses offres" : m.dispo}
          </span>
        </div>
        <Bouton href={m.lien ?? `/mentors/${m.slug}`} style="contour">
          Voir le profil
          <Icone nom="fleche" />
        </Bouton>
      </div>
    </article>
  );
}
