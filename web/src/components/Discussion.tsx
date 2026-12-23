"use client";

import { useState, type FormEvent } from "react";
import type { EspaceEtudiant } from "@/lib/types";
import { Bouton, Portrait } from "./ui";

export function Discussion({ conversation: c }: { conversation: EspaceEtudiant["conversation"] }) {
  const [messages, setMessages] = useState(c.messages);
  const [texte, setTexte] = useState("");

  // Pour l'instant le message reste dans la page ; il partira au serveur via lib/api.ts.
  const envoyer = (e: FormEvent) => {
    e.preventDefault();
    if (!texte.trim()) return;
    setMessages((m) => [...m, { auteur: "etudiant", texte: texte.trim() }]);
    setTexte("");
  };

  return (
    <section aria-label={`Discussion avec ${c.mentor.nom}`} className="flex min-w-0 flex-1 flex-col gap-[14px] rounded-[14px] border border-ligne bg-white p-4">
      <div className="flex items-center gap-[11px]">
        <Portrait src={c.mentor.photo} nom={c.mentor.nom} taille={44} />
        <div className="flex flex-1 flex-col gap-[2px]">
          <h2 className="text-[17px]/[23px] font-bold">{c.mentor.nom}</h2>
          <p className="text-[13px]/[18px] font-medium text-doux">{c.mentor.etudes}</p>
        </div>
      </div>
      <p className="text-[11px]/[15px] font-semibold text-doux">{c.horodatage}</p>
      {messages.map((m, i) => (
        <p key={i} className={`rounded-[10px] px-3 py-[10px] text-[14px]/[19px] break-words ${m.auteur === "mentor" ? "bg-rose" : "bg-sable"}`}>
          {m.texte}
        </p>
      ))}
      <form onSubmit={envoyer} className="flex flex-col items-start gap-[7px] lg:flex-row lg:items-center">
        <input
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Écris ton message…"
          aria-label="Ton message"
          className="h-[41px] w-full rounded-[9px] bg-page px-3 text-[14px]/[19px] placeholder:text-doux lg:flex-1"
        />
        <Bouton type="submit" className="px-[14px] py-[11px]">
          {"Envoyer  →"}
        </Bouton>
      </form>
    </section>
  );
}
