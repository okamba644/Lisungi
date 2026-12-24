"use client";

import { useEffect, useRef, useState } from "react";
import type { Piece } from "@/lib/serveur";
import { Bouton } from "./ui";

export const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const poids = (o: number) => (o < 1e6 ? `${Math.max(1, Math.round(o / 1000))} Ko` : `${(o / 1e6).toFixed(1).replace(".", ",")} Mo`);

/** Ce qui s’affiche dans la discussion : photo, note vocale ou fichier à télécharger. */
export function PieceJointe({ p, moi }: { p: Piece; moi: boolean }) {
  const adresse = `/api/pieces/${p.id}`;
  const cadre = `rounded-[18px] ${moi ? "rounded-br-[5px] bg-prune text-white" : "rounded-bl-[5px] border border-ligne bg-white"}`;
  if (p.type === "image")
    return (
      <a href={adresse} target="_blank" rel="noopener" className="block overflow-hidden rounded-[18px] border border-ligne bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- image privée, servie par le serveur PHP */}
        <img src={adresse} alt={p.nom} loading="lazy" className="block max-h-[300px] min-h-[80px] w-auto max-w-full object-contain" />
      </a>
    );
  if (p.type === "audio") return <Lecteur source={adresse} duree={p.duree ?? 0} className={cadre} clair={moi} />;
  return (
    <a href={adresse} download={p.nom} className={`flex max-w-full items-center gap-3 px-[14px] py-[11px] ${cadre}`}>
      <svg viewBox="0 0 20 20" width="22" height="22" fill="none" aria-hidden className="shrink-0"><path d="M5 3H11.5L15 6.5V17H5ZM11.5 3V6.5H15M10 8.5V13.5M7.8 11.5L10 13.7L12.2 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="flex min-w-0 flex-col">
        <span translate="no" className="text-[15px]/[20px] font-semibold break-all">{p.nom}</span>
        <span className={`text-[12px]/[17px] ${moi ? "text-white/80" : "text-doux"}`}>{poids(p.taille)}</span>
      </span>
    </a>
  );
}

/** Lecteur de note vocale : un bouton, l’avancée et la durée. */
export function Lecteur({ source, duree, className = "", clair }: { source: string; duree: number; className?: string; clair?: boolean }) {
  const son = useRef<HTMLAudioElement>(null);
  const [joue, setJoue] = useState(false);
  const [t, setT] = useState(0);
  const [rate, setRate] = useState(false);
  const basculer = () => {
    const a = son.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setRate(true));
    else a.pause();
  };
  return (
    <div className={`flex w-[250px] max-w-full items-center gap-3 px-3 py-[10px] ${className}`}>
      <audio ref={son} src={source} preload="none" onPlay={() => setJoue(true)} onPause={() => setJoue(false)} onEnded={() => { setJoue(false); setT(0); }} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onError={() => setRate(true)} />
      <button type="button" onClick={basculer} aria-label={joue ? "Mettre en pause" : "Écouter la note vocale"} className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-corail text-white hover:bg-brique">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden><path d={joue ? "M5 4H8.5V16H5ZM11.5 4H15V16H11.5Z" : "M6 3.5L16 10L6 16.5Z"} /></svg>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
        <span className={`h-[5px] overflow-hidden rounded-full ${clair ? "bg-white/30" : "bg-rose"}`}><span className="block h-full rounded-full bg-corail" style={{ width: `${Math.min(100, (t / Math.max(duree, 1)) * 100)}%` }} /></span>
        <span className="text-[12px]/[16px] font-medium tabular-nums">{rate ? "Lecture impossible ici" : minutes(joue || t ? t : duree)}</span>
      </div>
    </div>
  );
}

const DUREE_MAX = 180;
const FORMATS = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

/** Enregistre au micro. La personne réécoute avant d’envoyer. */
export function Enregistreur({ envoyer, fermer, occupe }: { envoyer: (son: Blob, duree: number) => void; fermer: () => void; occupe: boolean }) {
  const [duree, setDuree] = useState(0);
  const [son, setSon] = useState<{ blob: Blob; adresse: string }>();
  const [erreur, setErreur] = useState("");
  const [pret, setPret] = useState(false);
  const machine = useRef<MediaRecorder>(null);

  useEffect(() => {
    let fini = false;
    let flux: MediaStream | undefined;
    let adresse = "";
    let horloge: ReturnType<typeof setInterval> | undefined;
    const demarrer = async () => {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("non");
      flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (fini) return flux.getTracks().forEach((x) => x.stop());
      const type = FORMATS.find((x) => MediaRecorder.isTypeSupported(x));
      const m = new MediaRecorder(flux, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
      const bouts: Blob[] = [];
      const debut = Date.now();
      m.ondataavailable = (e) => e.data.size && bouts.push(e.data);
      m.onstop = () => {
        clearInterval(horloge);
        flux?.getTracks().forEach((x) => x.stop());
        if (fini) return;
        const blob = new Blob(bouts, { type: m.mimeType });
        adresse = URL.createObjectURL(blob);
        setDuree(Math.max(1, Math.round((Date.now() - debut) / 1000)));
        setSon({ blob, adresse });
      };
      m.start();
      machine.current = m;
      setPret(true);
      horloge = setInterval(() => {
        const s = (Date.now() - debut) / 1000;
        setDuree(s);
        if (s >= DUREE_MAX && m.state === "recording") m.stop();
      }, 250);
    };
    demarrer().catch((e: Error) => {
      if (!fini) setErreur(e.name === "NotAllowedError" ? "Autorise le micro dans ton navigateur, puis réessaie." : e.name === "NotFoundError" ? "Aucun micro trouvé sur cet appareil." : "Ce navigateur ne peut pas enregistrer ici.");
    });
    return () => {
      fini = true;
      clearInterval(horloge);
      if (machine.current?.state === "recording") machine.current.stop();
      flux?.getTracks().forEach((x) => x.stop());
      if (adresse) URL.revokeObjectURL(adresse);
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-ligne p-3">
      {erreur ? <p role="alert" className="flex-1 text-[14px]/[20px] font-semibold text-brique">{erreur}</p> : son ? (
        <Lecteur source={son.adresse} duree={duree} className="rounded-[18px] bg-page" />
      ) : (
        <p role="status" className="flex flex-1 items-center gap-3 px-2 text-[15px]/[21px] font-semibold">
          <span className="size-3 rounded-full bg-corail motion-safe:animate-pulse" />
          {pret ? <span className="tabular-nums">{minutes(duree)}</span> : "Micro en préparation…"}
        </p>
      )}
      <span className="ml-auto flex gap-2">
        <Bouton style="contour" onClick={fermer} className="px-4 py-[12px]">Annuler</Bouton>
        {!erreur && !son && <Bouton disabled={!pret} onClick={() => machine.current?.stop()} className="px-4 py-[12px]">Arrêter</Bouton>}
        {son && <Bouton disabled={occupe} onClick={() => envoyer(son.blob, duree)} className="px-4 py-[12px]">Envoyer</Bouton>}
      </span>
    </div>
  );
}

/** Allège une photo et enlève le lieu de prise de vue. Les autres fichiers partent tels quels. */
export async function alleger(f: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return f;
  try {
    const i = await createImageBitmap(f);
    const k = Math.min(1, 1800 / Math.max(i.width, i.height));
    const toile = document.createElement("canvas");
    toile.width = Math.max(1, Math.round(i.width * k));
    toile.height = Math.max(1, Math.round(i.height * k));
    const dessin = toile.getContext("2d")!;
    dessin.fillStyle = "#fff";
    dessin.fillRect(0, 0, toile.width, toile.height);
    dessin.drawImage(i, 0, 0, toile.width, toile.height);
    i.close();
    const b = await new Promise<Blob | null>((oui) => toile.toBlob(oui, "image/jpeg", 0.85));
    return b ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch {
    return f;
  }
}
