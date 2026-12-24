"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Avis } from "@/lib/demo-espaces";
import { SERVEUR, appeler, type CompteServeur } from "@/lib/serveur";
import { useFermeture } from "@/lib/fermeture";
import { Pastille } from "./Espace";
import { Icone } from "./Icones";
import { useSession } from "./Session";

const ICONES = { message: "message", annule: "croix", facture: "facture", seance: "calendrier", document: "document" } as const;

/** Cloche, visible seulement quand on est connecté. */
export function Notifications({ depart }: { depart: Avis[] }) {
  const [ouvert, setOuvert] = useState(false);
  const [avis, setAvis] = useState(() => depart.map((a, i) => ({ ...a, id: a.id ?? i })));
  const { changer } = useSession();
  const zone = useRef<HTMLDivElement>(null);
  const nouveaux = avis.filter((a) => a.nouveau).length;
  useFermeture(zone, ouvert, () => setOuvert(false));

  const lire = (id?: number) => {
    setAvis(avis.map((a) => (id === undefined || a.id === id ? { ...a, nouveau: false } : a)));
    if (SERVEUR) appeler<{ compte: CompteServeur }>("notifications/lues", { id: id }).then((r) => changer(r.compte)).catch(() => {});
  };

  return (
    <div ref={zone} className="lg:relative">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-label={nouveaux ? `Notifications, ${nouveaux} nouvelles` : "Notifications"}
        onClick={() => setOuvert(!ouvert)}
        className={`relative flex size-[41px] items-center justify-center rounded-full border bg-white transition-colors hover:border-corail ${ouvert ? "border-corail" : "border-ligne"}`}
      >
        <Icone nom="cloche" className={nouveaux ? "sonner" : ""} />
        {nouveaux > 0 && (
          <span className="absolute -top-[5px] -right-[5px]">
            <Pastille>{nouveaux}</Pastille>
          </span>
        )}
      </button>
      {ouvert && (
        <div className="ouvrir absolute top-[calc(100%+10px)] right-0 z-20 flex w-full max-w-[380px] flex-col rounded-[18px] border border-ligne bg-white p-2 shadow-[0_18px_40px_-12px_rgb(59_18_53/0.28)] lg:w-[380px]">
          <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-[10px]">
            <h2 className="text-[18px]/[24px] font-bold">Notifications</h2>
            {nouveaux > 0 && (
              <button type="button" onClick={() => lire()} className="text-[13px]/[18px] font-semibold text-brique underline underline-offset-2">
                Tout marquer comme lu
              </button>
            )}
          </div>
          {avis.length === 0 && <p className="px-3 pb-3 text-[14px]/[20px] text-doux">Rien de nouveau pour l’instant.</p>}
          <ul className="flex max-h-[60dvh] flex-col gap-1 overflow-y-auto">
            {avis.map((a) => (
              <li key={a.id}>
                <Link href={a.lien} onClick={() => { setOuvert(false); if (a.nouveau) lire(a.id); }} className={`flex gap-3 rounded-[12px] p-3 ${a.nouveau ? "bg-page hover:bg-rose" : "hover:bg-page"}`}>
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${a.nouveau ? "bg-corail text-white" : "bg-rose text-brique"}`}>
                    <Icone nom={ICONES[a.icone]} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-[2px]">
                    <span className="text-[15px]/[20px] font-bold">{a.titre}</span>
                    <span className="text-[14px]/[19px]">{a.texte}</span>
                    <span className="text-[12px]/[17px] font-medium text-doux">{a.quand}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
