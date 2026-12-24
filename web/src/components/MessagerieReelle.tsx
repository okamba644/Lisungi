"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { appeler, type CompteServeur, type Conversation, type MessageRecu } from "@/lib/serveur";
import { Avatar, CadreEspace, Pastille } from "./Espace";
import { Icone } from "./Icones";
import { useSession } from "./Session";
import { Attente } from "./donnees";
import { useMenuEtudiant, useMenuMentor } from "./menus";
import { Bouton } from "./ui";

const heure = (le: string) => le.slice(11, 16);
const jour = (le: string) => new Date(le.replace(" ", "T")).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

/** Répète une lecture tant que la page est visible. */
function useRepete(faire: () => void, delai: number) {
  const garde = useRef(faire);
  useEffect(() => {
    garde.current = faire;
  });
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && garde.current(), delai);
    return () => clearInterval(t);
  }, [delai]);
}

/** Messages privés. ?c=12 ouvre une conversation ; ?mentor=nom ou ?etudiant=5 en commence une. */
export function MessagerieReelle({ role }: { role: "etudiant" | "mentor" }) {
  const q = useSearchParams();
  const cle = q.toString();
  const menus = { etudiant: useMenuEtudiant(), mentor: useMenuMentor() };
  const [liste, setListe] = useState<Conversation[]>();
  const [actif, setActif] = useState<number>();
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");

  const relire = useCallback(() => appeler<Conversation[]>("conversations").then((l) => { setListe(l); return l; }), []);

  useEffect(() => {
    let actuel = true;
    const p = new URLSearchParams(cle);
    const mentor = p.get("mentor");
    const etudiant = Number(p.get("etudiant")) || 0;
    const demarrer = async () => {
      let id = Number(p.get("c")) || 0;
      if (mentor || etudiant) id = (await appeler<{ id: number }>("conversations", mentor ? { mentor } : { etudiant })).id;
      const l = await relire();
      if (!actuel) return;
      setErreur("");
      setActif(l.some((c) => c.id === id) ? id : undefined);
    };
    demarrer().catch(async (e: Error) => {
      await relire().catch(() => {});
      if (actuel) setErreur(e.message);
    });
    return () => {
      actuel = false;
    };
  }, [cle, relire]);
  useRepete(() => void relire().catch(() => {}), 10000);

  const conv = liste?.find((c) => c.id === actif);
  const vues = liste?.filter((c) => c.nom.toLowerCase().includes(recherche.trim().toLowerCase())) ?? [];
  return (
    <CadreEspace titre={role === "mentor" ? "Espace mentor" : "Espace étudiant"} menu={menus[role]} actif="Messages">
      {erreur && <p role="alert" className="rounded-[14px] bg-rose p-[14px] text-[15px]/[21px] font-semibold text-brique">{erreur}</p>}
      <div className="flex h-[min(680px,calc(100dvh-140px))] min-h-[460px] overflow-hidden rounded-[18px] border border-ligne bg-white">
        <aside aria-label="Conversations" className={`${conv ? "hidden" : "flex"} w-full flex-col gap-3 p-[14px] lg:flex lg:w-[310px] lg:shrink-0 lg:border-r lg:border-ligne`}>
          <h1 className="titre text-[26px]/[32px]">Messages</h1>
          {!liste ? <Attente /> : liste.length === 0 ? (
            <>
              <p className="text-[15px]/[22px] text-doux">{role === "mentor" ? "Les étudiants qui t’écrivent apparaîtront ici." : "Choisis un mentor et écris-lui ton premier message."}</p>
              {role === "etudiant" && <Bouton href="/mentors" className="justify-center px-5 py-[13px]">Trouver un mentor</Bouton>}
            </>
          ) : (
            <>
              <label className="flex items-center gap-2 rounded-full bg-page px-[14px] py-[9px] text-doux">
                <Icone nom="recherche" className="size-4" />
                <input value={recherche} onChange={(e) => setRecherche(e.target.value)} aria-label="Chercher une conversation" placeholder="Chercher" className="h-[22px] w-full bg-transparent text-[16px]/[22px] text-prune outline-none placeholder:text-doux" />
              </label>
              <ul className="-mx-[6px] flex flex-col gap-1 overflow-y-auto">
                {vues.map((c) => (
                  <li key={c.id}>
                    <button type="button" aria-current={c.id === actif ? "true" : undefined} onClick={() => { setErreur(""); setActif(c.id); }} className={`flex w-full items-center gap-[10px] rounded-[12px] p-[10px] text-left hover:bg-page ${c.id === actif ? "lg:bg-rose" : ""}`}>
                      <Avatar nom={c.nom} photo={c.photo ?? undefined} taille={48} enLigne={c.en_ligne} />
                      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <span className="flex justify-between gap-2 text-[14px]/[19px] font-bold">
                          <span className="truncate">{c.nom}</span>
                          {c.le && <span className="shrink-0 text-[12px]/[19px] font-medium text-doux">{heure(c.le)}</span>}
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className={`truncate text-[13px]/[18px] ${c.non_lus && c.id !== actif ? "font-semibold" : "text-doux"}`}>
                            {c.dernier ? <>{c.dernier.moi && <span>Toi : </span>}<span translate="no">{c.dernier.texte}</span></> : "Nouvelle conversation"}
                          </span>
                          {c.non_lus > 0 && c.id !== actif && <Pastille>{c.non_lus}</Pastille>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
        {conv ? <Discussion key={conv.id} c={conv} fermer={() => setActif(undefined)} relire={() => void relire().catch(() => {})} /> : (
          <div className="hidden flex-1 flex-col items-center justify-center gap-2 bg-page p-8 text-center lg:flex">
            <Icone nom="message" className="size-8 text-corail" />
            <p className="text-[16px]/[24px] font-semibold">Choisis une conversation.</p>
          </div>
        )}
      </div>
    </CadreEspace>
  );
}

function Discussion({ c, fermer, relire }: { c: Conversation; fermer: () => void; relire: () => void }) {
  const { changer } = useSession();
  const [messages, setMessages] = useState<MessageRecu[]>();
  const [vu, setVu] = useState(0);
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const bas = useRef<HTMLDivElement>(null);
  const dernier = useRef(0);
  const enCours = useRef(false);

  const lire = useCallback(async () => {
    if (enCours.current) return;
    enCours.current = true;
    try {
      const r = await appeler<{ messages: MessageRecu[]; vu: number }>(`conversations/${c.id}?apres=${dernier.current}`);
      if (r.messages.length) dernier.current = r.messages[r.messages.length - 1].id;
      setMessages((m) => [...(m ?? []), ...r.messages.filter((x) => !m?.some((y) => y.id === x.id))]);
      setVu(r.vu);
      // Des messages viennent d’être lus : les compteurs du menu et de la cloche baissent.
      if (r.messages.some((x) => !x.moi)) changer((await appeler<{ compte: CompteServeur | null }>("moi")).compte);
    } catch (e) {
      setErreur((e as Error).message);
    } finally {
      enCours.current = false;
    }
  }, [c.id, changer]);

  useEffect(() => {
    const t = setTimeout(() => void lire(), 0);
    return () => clearTimeout(t);
  }, [lire]);
  useRepete(() => void lire(), 4000);
  const nombre = messages?.length ?? 0;
  useEffect(() => {
    bas.current?.scrollTo({ top: bas.current.scrollHeight });
  }, [nombre]);

  const envoyer = async () => {
    const t = texte.trim();
    if (!t || occupe) return;
    setErreur("");
    setOccupe(true);
    try {
      await appeler(`conversations/${c.id}/messages`, { texte: t });
      setTexte("");
      await lire();
      relire();
    } catch (e) {
      setErreur((e as Error).message);
    }
    setOccupe(false);
  };

  return (
    <section aria-label={`Discussion avec ${c.nom}`} className="flex min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-[11px] border-b border-ligne px-4 py-3">
        <button type="button" aria-label="Retour aux conversations" onClick={fermer} className="-ml-2 p-2 lg:hidden">
          <Icone nom="retour" />
        </button>
        <Avatar nom={c.nom} photo={c.photo ?? undefined} enLigne={c.en_ligne} />
        <div className="flex min-w-0 flex-col gap-[2px]">
          <h2 className="truncate text-[16px]/[22px] font-bold">{c.nom}</h2>
          <p className="truncate text-[13px]/[18px] font-medium text-doux">{[c.en_ligne && "En ligne", c.filiere].filter(Boolean).join(" · ")}</p>
        </div>
      </header>
      <div ref={bas} role="log" aria-live="polite" className="flex flex-1 flex-col gap-[6px] overflow-y-auto bg-page px-4 py-4">
        <p className="mx-auto max-w-[46ch] pb-2 text-center text-[13px]/[18px] text-doux">Vous seuls voyez ces messages sur le site. N’envoie jamais un mot de passe ou un numéro de carte.</p>
        {!messages && <Attente />}
        {messages?.map((m, i) => (
          <div key={m.id} className="contents">
            {jour(m.le) !== (i ? jour(messages[i - 1].le) : "") && <p className="py-2 text-center text-[12px]/[16px] font-semibold text-doux first-letter:uppercase">{jour(m.le)}</p>}
            <div className={`flex max-w-[82%] flex-col gap-[3px] pb-1 lg:max-w-[66%] ${m.moi ? "items-end self-end" : "items-start self-start"}`}>
              <p translate="no" className={`max-w-full rounded-[18px] px-[14px] py-[10px] text-[15px]/[21px] break-words whitespace-pre-line ${m.moi ? "rounded-br-[5px] bg-prune text-white" : "rounded-bl-[5px] border border-ligne bg-white"}`}>{m.texte}</p>
              <span className="px-1 text-[12px]/[16px] font-medium text-doux">{m.moi && m.id === vu ? `${heure(m.le)} · Vu` : heure(m.le)}</span>
            </div>
          </div>
        ))}
      </div>
      {erreur && <p role="alert" className="border-t border-ligne bg-rose px-4 py-2 text-[14px]/[20px] font-semibold text-brique">{erreur}</p>}
      {c.actif ? (
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void envoyer(); }} className="flex items-end gap-2 border-t border-ligne p-3">
          <textarea
            value={texte}
            rows={Math.min(4, texte.split("\n").length)}
            maxLength={2000}
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => {
              // Entrée envoie, Maj + Entrée passe à la ligne.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void envoyer();
              }
            }}
            placeholder="Écris ton message…"
            aria-label="Ton message"
            className="min-w-0 flex-1 resize-none rounded-[22px] bg-page px-4 py-[11px] text-[16px]/[22px] placeholder:text-doux"
          />
          <Bouton type="submit" disabled={!texte.trim() || occupe} className="px-4 py-[13px] disabled:opacity-50">
            <span className="max-lg:sr-only">Envoyer</span>
            <Icone nom="fleche" />
          </Bouton>
        </form>
      ) : <p className="border-t border-ligne p-4 text-[14px]/[20px] text-doux">Cette personne n’est plus sur Lisungi.</p>}
    </section>
  );
}
