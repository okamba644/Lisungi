import type { Metadata } from "next";
import { Avatar, CARTE, CadreEspace, MENU_MENTOR, Pastille, TITRE_CARTE } from "@/components/Espace";
import { Bouton, Etiquette, classesEtiquette } from "@/components/ui";
import { DEMANDES, FILS_MENTOR, OFFRES_MENTOR } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Espace mentor" };

const INDICATEURS = [
  { n: "2", nom: "Demandes en attente" },
  { n: "2", nom: "Messages non lus" },
  { n: "1", nom: "Séance à venir" },
];
const CRENEAUX = [
  { jour: "Mar. 12 janv.", heures: ["18:00", "19:30"], pris: ["18:00"] },
  { jour: "Jeu. 14 janv.", heures: ["18:00", "19:30"], pris: [] as string[] },
];

export default function Page() {
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_MENTOR} actif="Vue d’ensemble">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-rose p-[18px]">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">TON ESPACE MENTOR</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Bonjour, Grâce Caleb !</h1>
        <p className="text-[15px]/[20px] text-doux lg:text-[17px]/[23px]">Deux étudiants attendent ta réponse.</p>
        <Bouton href="/espace-mentor/proposer" className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">Créer une offre</Bouton>
      </section>

      <ul className="grid gap-2 lg:grid-cols-3">
        {INDICATEURS.map((i) => (
          <li key={i.nom} className="flex items-center gap-2 rounded-[12px] border border-ligne bg-white p-3">
            <span className="text-[21px]/[28px] font-bold">{i.n}</span>
            <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
          </li>
        ))}
      </ul>

      <section id="demandes" className={CARTE}>
        <h2 className={TITRE_CARTE}>Demandes de séance</h2>
        <ul className="flex flex-col">
          {DEMANDES.map((d) => (
            <li key={d.nom} className="flex flex-col gap-3 border-t border-ligne py-[14px] first:border-t-0 first:pt-1 last:pb-0 lg:flex-row lg:items-center">
              <div className="flex flex-1 gap-3">
                <Avatar nom={d.nom} />
                <div className="flex flex-col gap-[2px]">
                  <p className="text-[16px]/[22px] font-bold">
                    {d.nom} · {d.sujet}
                  </p>
                  <p className="text-[13px]/[18px] font-semibold text-doux">
                    {d.quand} · {d.prix} DH
                  </p>
                  <p className="text-[14px]/[19px] text-doux">« {d.mot} »</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Bouton style="contour" className="px-4 py-[11px] max-lg:flex-1 max-lg:justify-center">Refuser</Bouton>
                <Bouton className="px-4 py-[11px] max-lg:flex-1 max-lg:justify-center">Accepter</Bouton>
              </div>
            </li>
          ))}
        </ul>
      </section>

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
          <Bouton className="mt-auto self-start px-[15px] py-[11px]">{"Voir la séance  →"}</Bouton>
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

      <section id="creneaux" className={CARTE}>
        <div className="flex items-center justify-between gap-3">
          <h2 className={TITRE_CARTE}>Mes créneaux</h2>
          <Bouton style="carre" className="px-[15px] py-[11px]">Ajouter</Bouton>
        </div>
        <dl className="flex flex-col gap-3">
          {CRENEAUX.map((c) => (
            <div key={c.jour} className="flex items-center gap-3">
              <dt className="w-[100px] text-[14px]/[19px] font-semibold">{c.jour}</dt>
              <dd className="flex gap-[7px]">
                {c.heures.map((h) => (
                  <span key={h} className={classesEtiquette(c.pris.includes(h) ? "plein" : "rose")}>
                    {c.pris.includes(h) ? `${h} · Naomie` : `${h} · Libre`}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </CadreEspace>
  );
}
