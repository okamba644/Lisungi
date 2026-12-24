import type { Metadata } from "next";
import { DossierRefuse } from "@/components/DossierRefuse";
import { Icone } from "@/components/Icones";
import { SERVEUR } from "@/lib/serveur";
import { Bouton } from "@/components/ui";

export const metadata: Metadata = { title: "Dossier en vérification" };

const SUIVI = [
  { nom: "Compte créé", texte: "Ton e-mail et ton mot de passe sont enregistrés.", etat: "fait" },
  { nom: "Dossier envoyé", texte: "On a bien reçu tes informations et tes diplômes.", etat: "fait" },
  { nom: "Vérification", texte: "L’équipe Lisungi lit ton dossier.", etat: "en cours" },
  { nom: "Espace mentor ouvert", texte: SERVEUR ? "Tu reçois une notification." : "Tu reçois un e-mail et une notification.", etat: "" },
];

/** Ce que voit un mentor tant que le super admin n’a pas validé son dossier. */
export default function Page() {
  return (
    <DossierRefuse>
    <div className="contenu py-[22px] lg:pt-[45px] lg:pb-24">
      <div className="mx-auto flex max-w-[860px] flex-col gap-6 lg:gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="titre text-[42px]/[44px] lg:text-[72px]/[74px]">Ton dossier est envoyé.</h1>
          <p className="text-[17px]/[25px] text-doux lg:text-[20px]/[29px]">{SERVEUR ? "Reviens te connecter : une notification te prévient dès que ton espace mentor est ouvert." : "On te prévient par e-mail dès que ton espace mentor est ouvert."}</p>
        </header>
        <ol className="flex flex-col gap-1 rounded-[18px] border border-ligne bg-white p-[18px] lg:p-7">
          {SUIVI.map((s) => (
            <li key={s.nom} aria-current={s.etat === "en cours" ? "step" : undefined} className={`flex items-center gap-4 rounded-[14px] p-3 ${s.etat === "en cours" ? "bg-sable" : ""}`}>
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${s.etat === "fait" ? "bg-corail text-white" : s.etat ? "bg-white text-brique" : "bg-page text-doux"}`}>
                <Icone nom={s.etat === "fait" ? "valide" : s.etat ? "document" : "espace"} />
              </span>
              <span className="flex flex-col gap-px">
                <span className="text-[16px]/[22px] font-bold">{s.nom}</span>
                <span className="text-[14px]/[20px] text-doux">{s.texte}</span>
              </span>
            </li>
          ))}
        </ol>
        <Bouton href="/contact" style="contour" className="justify-center px-6 py-[15px] lg:self-start">Écrire à l’équipe</Bouton>
      </div>
    </div>
    </DossierRefuse>
  );
}
