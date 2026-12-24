import type { Metadata } from "next";
import { AccueilReel } from "@/components/AccueilReel";
import { SERVEUR } from "@/lib/serveur";
import { Avatar, CARTE, CadreEspace, MENU_MENTOR, Pastille, TITRE_CARTE } from "@/components/Espace";
import { CreneauxMentor, DemandesMentor } from "@/components/EspaceMentor";
import { Bouton, Etiquette } from "@/components/ui";
import { FILS_MENTOR, OFFRES_MENTOR } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Espace mentor" };

export default function Page() {
  if (SERVEUR) return <AccueilReel role="mentor" />;
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_MENTOR} actif="Vue d’ensemble">
      <DemandesMentor />

      <div className="grid gap-3 lg:grid-cols-2">
        <section className={CARTE}>
          <h2 className={TITRE_CARTE}>Messages</h2>
          <ul className="flex flex-col gap-3">
            {FILS_MENTOR.slice(0, 2).map((f) => (
              <li key={f.id} className="flex items-center gap-[10px]">
                <Avatar nom={f.nom} enLigne={f.enLigne} />
                <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                  <span className="text-[15px]/[20px] font-bold">{f.nom}</span>
                  <span className="truncate text-[14px]/[19px] font-medium">{f.messages[f.messages.length - 1].texte}</span>
                </span>
                <Pastille>{f.nonLus}</Pastille>
              </li>
            ))}
          </ul>
          <Bouton href="/espace-mentor/messages" style="carre" className="mt-auto self-start px-[15px] py-[11px]">
            {"Répondre  →"}
          </Bouton>
        </section>
        <section id="seances" className={CARTE}>
          <h2 className={TITRE_CARTE}>Prochaine séance</h2>
          <div className="flex items-center gap-[10px]">
            <Avatar nom="Naomie" />
            <div className="flex flex-col gap-[2px]">
              <p className="text-[16px]/[22px] font-bold">Développement avec Naomie</p>
              <p className="text-[13px]/[18px] font-medium text-doux">Mar. 12 janvier · 18:00–19:00</p>
            </div>
          </div>
          <Etiquette taille="px-[10px] py-[5px]">Confirmée</Etiquette>
          <details className="group mt-auto">
            <summary className="flex w-fit cursor-pointer list-none items-center rounded-full bg-corail px-[15px] py-[11px] text-[14px]/[19px] font-semibold text-white hover:bg-brique">Voir la séance</summary>
            <p className="pt-3 text-[14px]/[20px] text-doux">En ligne, 1 heure, 150 DH déjà payés. Naomie veut revoir les API REST avec des exercices.</p>
          </details>
        </section>
      </div>

      <section id="offres" className={CARTE}>
        <div className="flex items-center justify-between gap-3">
          <h2 className={TITRE_CARTE}>Mes offres</h2>
          <Bouton href="/espace-mentor/proposer" style="carre" className="px-[15px] py-[11px]">Créer</Bouton>
        </div>
        <ul className="flex flex-col">
          {OFFRES_MENTOR.map((o) => (
            <li key={o.nom} className="flex items-center justify-between gap-3 border-t border-ligne py-3 first:border-t-0 last:pb-0">
              <span className="flex flex-col gap-[2px]">
                <span className="text-[16px]/[22px] font-bold">{o.nom}</span>
                <span className="text-[13px]/[18px] font-medium text-doux">
                  {`${o.detail} · ${o.inscrits} ${o.inscrits > 1 ? "inscrits" : "inscrit"}`}
                </span>
              </span>
              <span className="shrink-0 text-[15px]/[20px] font-bold">{`${o.prix} DH / h`}</span>
            </li>
          ))}
        </ul>
      </section>

      <CreneauxMentor />
    </CadreEspace>
  );
}
