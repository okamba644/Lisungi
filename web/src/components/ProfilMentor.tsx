"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { joursDe, type Fiche } from "@/lib/mentors-reels";
import { CHAMP, Champ, FILIERES, Liste, VILLES } from "./Acces";
import { annoncer } from "./Annonce";
import { CadreEspace } from "./Espace";
import { BLOC, JOURS, LANGUES, Plusieurs, TITRE } from "./FormulaireOffre";
import { PhotoProfil } from "./PhotoProfil";
import { Attente, useDonnees } from "./donnees";
import { useMenuMentor } from "./menus";
import { useEnvoi } from "./envoi";
import { Bouton } from "./ui";

export function ProfilMentor() {
  const menu = useMenuMentor();
  const router = useRouter();
  const { donnees: f, erreur: souci } = useDonnees<Fiche>("mentor");
  const { envoyer, erreur, occupe } = useEnvoi();
  const [photo, setPhoto] = useState<Blob>();
  return (
    <CadreEspace titre="Espace mentor" menu={menu} actif="Mon profil">
      <header className="flex flex-col gap-2">
        <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Mon profil.</h1>
        <p className="text-[15px]/[21px] text-doux lg:text-[17px]/[23px]">C’est ce que les étudiants voient avant de te choisir.</p>
      </header>
      {!f ? <Attente erreur={souci} /> : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            if (photo) d.set("photo", photo, "photo.jpg");
            if (!(await envoyer("mentor/profil", d))) return;
            annoncer("Ton profil est à jour.");
            router.push("/espace-mentor");
          }}
          className="flex flex-col gap-[14px]"
        >
          <section className={BLOC}>
            <h2 className={TITRE}>Toi</h2>
            <PhotoProfil actuelle={f.photo ?? undefined} changer={setPhoto} />
            <div className="grid gap-4 lg:grid-cols-2">
              <Liste nom="Filière" cle="filiere" options={FILIERES} valeur={f.filiere ?? undefined} invite="Choisis ta filière" />
              <Liste nom="Ta ville" cle="ville" options={VILLES} valeur={f.ville ?? undefined} />
            </div>
            <label className="flex flex-col gap-[6px]">
              <span className="text-[14px]/[19px] font-semibold">Présentation</span>
              <textarea name="description" required maxLength={3000} defaultValue={f.description} className={`${CHAMP.replace("h-[47px]", "h-[140px]")} resize-none py-3`} />
            </label>
          </section>
          <section id="horaires" className={`${BLOC} scroll-mt-4`}>
            <h2 className={TITRE}>Langues et horaires</h2>
            <Plusieurs cle="langues[]" nom="Langues parlées" options={LANGUES} depart={f.langues.length ? f.langues : ["Français"]} />
            <Plusieurs cle="jours[]" nom="Jours disponibles" options={JOURS} depart={joursDe(f)} />
            <div className="grid grid-cols-2 gap-4">
              <Champ nom="De" cle="de" type="time" valeur={f.disponibilites[0]?.de ?? "17:00"} requis />
              <Champ nom="À" cle="a" type="time" valeur={f.disponibilites[0]?.a ?? "20:00"} requis />
            </div>
          </section>
          {erreur}
          <Bouton type="submit" disabled={occupe} className="justify-center px-8 py-[17px] text-[16px]/[19px]! lg:self-start">Enregistrer mon profil</Bouton>
        </form>
      )}
    </CadreEspace>
  );
}
