"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Fil } from "@/lib/demo-espaces";
import { Avatar, Pastille } from "./Espace";
import { Icone } from "./Icones";
import { Bouton } from "./ui";

export function Messagerie({ fils: initiaux, listeDabord = false }: { fils: Fil[]; listeDabord?: boolean }) {
  const [fils, setFils] = useState(initiaux);
  const [actif, setActif] = useState(initiaux[0].id);
  const [liste, setListe] = useState(listeDabord); // mobile : liste ou discussion
  const [texte, setTexte] = useState("");
  const [recherche, setRecherche] = useState("");
  const bas = useRef<HTMLDivElement>(null);
  const fil = fils.find((f) => f.id === actif)!;

  const nombre = fil.messages.length;
  useEffect(() => {
    bas.current?.scrollTo({ top: bas.current.scrollHeight, behavior: "smooth" });
  }, [actif, nombre]);
  const visibles = fils.filter((f) => f.nom.toLowerCase().includes(recherche.trim().toLowerCase()));

  const ouvrir = (id: string) => {
    setActif(id);
    setListe(false);
    setFils((l) => l.map((f) => (f.id === id ? { ...f, nonLus: 0 } : f)));
  };
  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    const t = texte.trim();
    if (!t) return;
    const heure = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    setFils((l) => l.map((f) => (f.id === actif ? { ...f, heure, messages: [...f.messages, { moi: true, texte: t, heure }] } : f)));
    setTexte("");
  };

  return (
    <div className="flex h-[640px] overflow-hidden rounded-[18px] border border-ligne bg-white">
      <aside aria-label="Conversations" className={`${liste ? "flex" : "hidden"} w-full flex-col gap-3 p-[14px] lg:flex lg:w-[310px] lg:shrink-0 lg:border-r lg:border-ligne`}>
        <h1 className="titre text-[26px]/[32px]">Messages</h1>
        <label className="flex items-center gap-2 rounded-full bg-page px-[14px] py-[9px] text-doux">
          <Icone nom="recherche" className="size-4" />
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} aria-label="Chercher une conversation" placeholder="Chercher" className="h-[19px] w-full bg-transparent text-[14px]/[19px] text-prune outline-none placeholder:text-doux" />
        </label>
        <ul className="-mx-[6px] flex flex-col gap-1 overflow-y-auto">
          {visibles.length === 0 && <li className="p-[10px] text-[14px]/[20px] text-doux">Personne à ce nom.</li>}
          {visibles.map((f) => {
            const dernier = f.messages[f.messages.length - 1];
            return (
              <li key={f.id}>
                <button type="button" onClick={() => ouvrir(f.id)} className={`flex w-full items-center gap-[10px] rounded-[12px] p-[10px] text-left hover:bg-page ${f.id === actif ? "lg:bg-rose" : ""}`}>
                  <Avatar nom={f.nom} photo={f.photo} taille={48} enLigne={f.enLigne} />
                  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="flex justify-between gap-2 text-[14px]/[19px] font-bold">
                      <span className="truncate">{f.nom}</span>
                      <span className="shrink-0 text-[12px]/[19px] font-medium text-doux">{f.heure}</span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate text-[13px]/[18px] ${f.nonLus ? "font-semibold" : "text-doux"}`}>
                        {dernier.moi ? "Toi : " : ""}
                        {dernier.texte}
                      </span>
                      {f.nonLus > 0 && (
                        <span className={f.id === actif ? "lg:hidden" : ""}>
                          <Pastille>{f.nonLus}</Pastille>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section aria-label={`Discussion avec ${fil.nom}`} className={`${liste ? "hidden" : "flex"} min-w-0 flex-1 flex-col lg:flex`}>
        <header className="flex items-center gap-[11px] border-b border-ligne px-4 py-3">
          <button type="button" aria-label="Retour aux conversations" onClick={() => setListe(true)} className="p-1 lg:hidden">
            <Icone nom="retour" />
          </button>
          <Avatar nom={fil.nom} photo={fil.photo} enLigne={fil.enLigne} />
          <div className="flex min-w-0 flex-col gap-[2px]">
            <h2 className="truncate text-[16px]/[22px] font-bold">{fil.nom}</h2>
            <p className="truncate text-[13px]/[18px] font-medium text-doux">
              {fil.enLigne && <span className="text-brique">En ligne · </span>}
              {fil.sousTitre}
            </p>
          </div>
        </header>
        <div ref={bas} className="flex flex-1 flex-col gap-[6px] overflow-y-auto bg-page px-4 py-4">
          <p className="pb-2 text-center text-[12px]/[16px] font-semibold text-doux">{fil.jour}</p>
          {fil.messages.map((m, i) => (
            <div key={`${actif}-${i}`} className={`entree flex max-w-[82%] flex-col gap-[3px] pb-1 lg:max-w-[66%] ${m.moi ? "self-end items-end" : "items-start"}`}>
              <p className={`rounded-[18px] px-[14px] py-[10px] text-[15px]/[21px] break-words ${m.moi ? "rounded-br-[5px] bg-prune text-white" : "rounded-bl-[5px] border border-ligne bg-white"}`}>{m.texte}</p>
              <span className="px-1 text-[11px]/[15px] font-medium text-doux">
                {m.heure}
                {m.vu ? " · Vu" : ""}
              </span>
            </div>
          ))}
          {fil.ecrit && (
            <p className="flex w-fit items-center gap-[5px] rounded-[18px] rounded-bl-[5px] border border-ligne bg-white px-[14px] py-[13px]" aria-label={`${fil.nom} écrit`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-[6px] ecrire rounded-full bg-doux" style={{ animationDelay: `${i * 180}ms` }} />
              ))}
            </p>
          )}
        </div>
        <form onSubmit={envoyer} className="flex items-center gap-2 border-t border-ligne p-3">
          <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Écris ton message…" aria-label="Ton message" className="h-[43px] min-w-0 flex-1 rounded-full bg-page px-4 text-[15px]/[20px] placeholder:text-doux" />
          <Bouton type="submit" className="px-4 py-3">
            <span className="hidden lg:inline">Envoyer</span>
            <Icone nom="fleche" />
            <span className="sr-only lg:hidden">Envoyer</span>
          </Bouton>
        </form>
      </section>
    </div>
  );
}
