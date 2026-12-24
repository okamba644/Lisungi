"use client";

import { useEffect, useState } from "react";
import { Icone } from "./Icones";

const COTE = 640;

/** Recadre au centre et allège la photo avant l’envoi. Le lieu de prise de vue, gardé par les téléphones, disparaît aussi. */
async function preparer(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier);
  const c = Math.min(image.width, image.height);
  const toile = document.createElement("canvas");
  toile.width = toile.height = Math.min(COTE, c);
  const dessin = toile.getContext("2d")!;
  dessin.fillStyle = "#fff";
  dessin.fillRect(0, 0, toile.width, toile.width);
  // Un peu plus haut que le milieu : c’est là que se trouve le visage sur un portrait.
  dessin.drawImage(image, (image.width - c) / 2, (image.height - c) / 3, c, c, 0, 0, toile.width, toile.width);
  image.close();
  return new Promise((oui, non) => toile.toBlob((b) => (b ? oui(b) : non(new Error("photo"))), "image/jpeg", 0.88));
}

export function PhotoProfil({ actuelle, changer, facultative }: { actuelle?: string; facultative?: boolean; changer: (photo: Blob | undefined) => void }) {
  const [apercu, setApercu] = useState<string>();
  const [erreur, setErreur] = useState(false);
  useEffect(() => () => { if (apercu) URL.revokeObjectURL(apercu); }, [apercu]);
  const visible = apercu ?? actuelle;

  const choisir = async (champ: HTMLInputElement) => {
    const fichier = champ.files?.[0];
    if (!fichier) return;
    try {
      const photo = await preparer(fichier);
      setErreur(false);
      setApercu(URL.createObjectURL(photo));
      changer(photo);
    } catch {
      champ.value = "";
      setErreur(true);
      setApercu(undefined);
      changer(undefined);
    }
  };

  return (
    <label className="relative flex cursor-pointer items-center gap-4 rounded-[14px] border border-dashed border-case bg-page p-4 hover:bg-rose has-focus-visible:outline-2 has-focus-visible:outline-corail">
      <span className="flex size-[84px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-corail">
        {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local, avant l’envoi */}
        {visible ? <img src={visible} alt="Ta photo de profil" className="size-full object-cover" /> : <Icone nom="photo" />}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-[15px]/[20px] font-semibold">{visible ? "Changer ma photo de profil" : "Ajouter ma photo de profil"}</span>
        <span className="text-[13px]/[18px] text-doux">Un portrait net, où on voit bien ton visage. Les étudiants la verront.</span>
        {erreur && <span role="alert" className="text-[13px]/[18px] font-semibold text-brique">Cette photo ne s’ouvre pas. Choisis une image JPEG ou PNG.</span>}
      </span>
      <input type="file" required={!visible && !facultative} accept="image/jpeg,image/png,image/webp" aria-label="Photo de profil" className="sr-only" onChange={(e) => void choisir(e.currentTarget)} />
    </label>
  );
}
