import type { Metadata } from "next";
import { Avatar, CARTE, CadreEspace, MENU_ADMIN, TITRE_CARTE } from "@/components/Espace";
import { Bouton, Etiquette } from "@/components/ui";
import { ADMIN as A } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Super admin", robots: { index: false } };

export default function Page() {
  const max = Math.max(...A.semaines.map((s) => s.n));
  return (
    <CadreEspace titre="Super admin" menu={MENU_ADMIN} actif="Résumé">
      <section className="flex flex-col gap-[9px] rounded-[18px] bg-prune p-[18px] text-white">
        <Etiquette ton="sable" taille="px-[10px] py-[5px]">SUPER ADMIN</Etiquette>
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Toute l’activité.</h1>
        <p className="text-[15px]/[20px] text-white/80 lg:text-[17px]/[23px]">Lundi 11 janvier 2027 · 2 mentors attendent ta validation.</p>
        <Bouton href="/admin/mentors" className="mt-1 justify-center px-5 py-[13px] text-[15px]/[19px]! lg:self-start">Voir les dossiers</Bouton>
      </section>

      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {A.indicateurs.map((i) => (
          <li key={i.nom} className="flex flex-col gap-1 rounded-[14px] border border-ligne bg-white p-[14px]">
            <span className="text-[13px]/[18px] font-semibold text-doux">{i.nom}</span>
            <span className="titre text-[26px]/[30px] whitespace-nowrap lg:text-[32px]/[36px]">{i.n}</span>
            <span className="text-[13px]/[18px] font-medium text-brique">{i.detail}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <section className={CARTE}>
          <h2 className={TITRE_CARTE}>Séances par semaine</h2>
          <ol className="flex h-[224px] lg:h-[210px] items-end gap-[6px] lg:gap-3">
            {A.semaines.map((s, i) => (
              <li key={s.nom} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[13px]/[18px] font-bold">{s.n}</span>
                <span className={`w-full max-w-[44px] rounded-t-[6px] ${i === A.semaines.length - 1 ? "bg-corail" : "bg-saumon"}`} style={{ height: (s.n / max) * 145 }} />
                <span className="h-7 text-center text-[11px]/[14px] font-medium text-doux lg:h-[14px]">{s.nom}</span>
              </li>
            ))}
          </ol>
        </section>
        <section id="mentors" className={CARTE}>
          <h2 className={TITRE_CARTE}>Mentors à valider</h2>
          <ul className="flex flex-col">
            {A.aValider.map((m) => (
              <li key={m.nom} className="flex flex-col gap-3 border-t border-ligne py-3 first:border-t-0 first:pt-0 last:pb-0">
                <div className="flex items-center gap-[10px]">
                  <Avatar nom={m.nom} taille={40} />
                  <div className="flex flex-col gap-px">
                    <p className="text-[15px]/[20px] font-bold">{m.nom}</p>
                    <p className="text-[13px]/[18px] font-medium text-doux">{m.detail}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Bouton href="/admin/dossier" style="contour" className="px-4 py-2">Voir le dossier</Bouton>
                  <Bouton className="px-4 py-2">Valider</Bouton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <section id="seances" className={CARTE}>
          <h2 className={TITRE_CARTE}>Dernières séances</h2>
          <ul className="flex flex-col">
            {A.seances.map((s) => (
              <li key={s.etudiant} className="flex items-center justify-between gap-3 border-t border-ligne py-3 first:border-t-0 first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-col gap-px">
                  <p className="text-[14px]/[19px] font-bold">
                    {s.etudiant} avec {s.mentor}
                  </p>
                  <p className="text-[13px]/[18px] font-medium text-doux">
                    {s.quand} · {s.prix}
                  </p>
                </div>
                <Etiquette ton={s.statut === "En attente" ? "sable" : "rose"} taille="px-[10px] py-[5px]">{s.statut}</Etiquette>
              </li>
            ))}
          </ul>
        </section>
        <section className={CARTE}>
          <h2 className={TITRE_CARTE}>Activité récente</h2>
          <ol className="flex flex-col gap-[10px]">
            {A.activite.map((a) => (
              <li key={a.heure} className="flex gap-3 text-[14px]/[19px]">
                <time className="w-[38px] shrink-0 font-semibold text-doux">{a.heure}</time>
                {a.texte}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </CadreEspace>
  );
}
