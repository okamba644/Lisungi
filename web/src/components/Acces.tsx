"use client";

import Image from "@/components/Image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SERVEUR } from "@/lib/serveur";
import { Avatar } from "./Espace";
import { useEnvoi } from "./envoi";
import { Bouton } from "./ui";

export const CHAMP = "h-[47px] w-full rounded-[10px] border border-ligne bg-page px-[14px] text-[15px]/[20px] font-medium placeholder:font-normal placeholder:text-doux";

export const FILIERES = ["Informatique", "Développement web et mobile", "Réseaux et télécoms", "Cybersécurité", "Data et intelligence artificielle", "Mathématiques", "Physique", "Chimie", "Biologie", "Génie civil", "Génie électrique", "Génie mécanique", "Génie industriel", "Architecture", "Agronomie", "Environnement", "Médecine", "Pharmacie", "Médecine dentaire", "Soins infirmiers", "Économie", "Gestion", "Management", "Comptabilité et finance", "Marketing", "Commerce international", "Logistique et transport", "Ressources humaines", "Banque et assurance", "Droit", "Sciences politiques", "Relations internationales", "Sociologie et psychologie", "Lettres et langues", "Traduction", "Journalisme et communication", "Enseignement", "Arts et design", "Audiovisuel et cinéma", "Tourisme et hôtellerie", "Sport", "Classes préparatoires", "Lycée", "Autre filière"];
/** Les 54 pays d’Afrique. */
export const PAYS = ["Afrique du Sud", "Algérie", "Angola", "Bénin", "Botswana", "Burkina Faso", "Burundi", "Cameroun", "Cap-Vert", "Centrafrique", "Comores", "Congo-Brazzaville", "Côte d’Ivoire", "Djibouti", "Égypte", "Érythrée", "Eswatini", "Éthiopie", "Gabon", "Gambie", "Ghana", "Guinée", "Guinée-Bissau", "Guinée équatoriale", "Kenya", "Lesotho", "Liberia", "Libye", "Madagascar", "Malawi", "Mali", "Maroc", "Maurice", "Mauritanie", "Mozambique", "Namibie", "Niger", "Nigeria", "Ouganda", "RDC", "Rwanda", "Sao Tomé-et-Principe", "Sénégal", "Seychelles", "Sierra Leone", "Somalie", "Soudan", "Soudan du Sud", "Tanzanie", "Tchad", "Togo", "Tunisie", "Zambie", "Zimbabwe"];
/** De cette année jusqu’à 1980. */
export const ANNEES = Array.from({ length: new Date().getFullYear() - 1979 }, (_, i) => String(new Date().getFullYear() - i));
export const VILLES = ["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"];

export function Champ({ nom, type = "text", exemple, aide, valeur, requis, min, cle }: { nom: string; cle?: string; type?: string; exemple?: string; aide?: string; valeur?: string; requis?: boolean; min?: number }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-[14px]/[19px] font-semibold">{nom}</span>
      <input name={cle} type={type} placeholder={exemple} defaultValue={valeur} required={requis} minLength={min} className={CHAMP} />
      {aide && <span className="text-[13px]/[18px] text-doux">{aide}</span>}
    </label>
  );
}

export function Liste({ nom, options, cle, valeur, invite }: { nom: string; options: string[]; cle?: string; valeur?: string; invite?: string }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-[14px]/[19px] font-semibold">{nom}</span>
      <select name={cle} defaultValue={valeur ?? (invite ? "" : undefined)} required={Boolean(invite)} className={CHAMP}>
        {invite && <option value="" disabled>{invite}</option>}
        {(valeur && !options.includes(valeur) ? [valeur, ...options] : options).map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

type Role = "etudiant" | "mentor";

/** Cadre commun : se connecter ou créer un compte. Le choix étudiant ou mentor se fait seulement à la création du compte. */
export function Cadre({ page, role = "etudiant", titre, intro, children }: { page?: "connexion" | "inscription"; role?: Role; titre: string; intro: string; children: ReactNode }) {
  const onglet = (p: "connexion" | "inscription", nom: string) => (
    <Link href={`/${p}`} aria-current={p === page ? "page" : undefined} className={`flex-1 rounded-full px-5 py-[10px] text-center whitespace-nowrap text-[14px]/[19px] font-semibold ${p === page ? "bg-white" : "text-doux hover:text-prune"}`}>
      {nom}
    </Link>
  );
  const choix = (r: Role, nom: string, texte: string) => (
    <Link href={r === "mentor" ? "/inscription/mentor" : "/inscription"} aria-current={r === role ? "true" : undefined} className={`flex flex-col gap-[2px] rounded-[14px] border p-[14px] ${r === role ? "border-corail bg-rose" : "border-ligne bg-white hover:bg-page"}`}>
      <span className="text-[17px]/[23px] font-bold">{nom}</span>
      <span className="text-[13px]/[18px] text-doux">{texte}</span>
    </Link>
  );
  return (
    <div className="contenu py-[22px] lg:py-[45px]">
      <div className="mx-auto flex max-w-[1100px] flex-col overflow-hidden rounded-[24px] bg-white lg:flex-row lg:rounded-[32px]">
        <div className="flex flex-1 flex-col gap-[18px] px-5 py-6 lg:px-11 lg:py-10">
          {page && (
            <div className="flex rounded-full bg-rose p-1 lg:self-start">
              {onglet("connexion", "Se connecter")}
              {onglet("inscription", "Créer un compte")}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <h1 className="titre text-[36px]/[38px] lg:text-[48px]/[50px]">{titre}</h1>
            <p className="text-[15px]/[21px] text-doux">{intro}</p>
          </div>
          {page === "inscription" && (
            <nav aria-label="Je suis" className="grid grid-cols-2 gap-3">
              {choix("etudiant", "Étudiant", "Je cherche un mentor")}
              {choix("mentor", "Mentor", "J’aide les étudiants")}
            </nav>
          )}
          {children}
        </div>
        <div className="relative hidden lg:block lg:w-[420px] lg:shrink-0">
          <Image src="/images/accueil-etudiants.webp" alt="" fill priority className="object-cover" />
        </div>
      </div>
    </div>
  );
}

/* À la mise en service : ajouter le logo officiel fourni par Google, exigé sur ce bouton. */
function AvecGoogle({ lien }: { lien: string }) {
  if (SERVEUR) return null; // revient quand les clés Google seront en place
  return (
    <>
      <Bouton href={lien} style="contour" className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
        Continuer avec Google
      </Bouton>
      <p className="flex items-center gap-3 text-[14px]/[19px] text-doux">
        <span className="h-px flex-1 bg-ligne" />
        ou avec ton e-mail
        <span className="h-px flex-1 bg-ligne" />
      </p>
    </>
  );
}

function MotDePasse({ nom, valeur, changer, aide, erreur }: { nom: string; valeur: string; changer: (v: string) => void; aide?: string; erreur?: string }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-[14px]/[19px] font-semibold">{nom}</span>
      <input type="password" required minLength={8} autoComplete="new-password" placeholder="••••••••" value={valeur} onChange={(e) => changer(e.target.value)} aria-invalid={!!erreur} className={`${CHAMP} ${erreur ? "border-corail" : ""}`} />
      {(erreur || aide) && <span className={`text-[13px]/[18px] ${erreur ? "font-semibold text-brique" : "text-doux"}`}>{erreur || aide}</span>}
    </label>
  );
}

function MotDePasseOublie() {
  return (
    <Link href={SERVEUR ? "/mot-de-passe" : "/contact"} className="self-start text-[14px]/[19px] font-semibold text-brique underline underline-offset-2">
      Mot de passe oublié ?
    </Link>
  );
}

/** Le temps des maquettes, l’adresse saisie donne le rôle (mentor@…, admin@…). En service, c’est le serveur qui le renvoie. */
const espaceSelonRole = (email: string) => (/^admin/i.test(email) ? "/admin" : /^mentor/i.test(email) ? "/espace-mentor" : "/tableau-de-bord");

/** Une seule connexion pour tous : chacun est dirigé vers son espace selon son rôle. */
export function Connexion({ mentor }: { mentor?: { nom: string; photo: string } }) {
  const router = useRouter();
  const { envoyer, erreur, occupe } = useEnvoi();
  return (
    <Cadre page="connexion" titre="Content de te revoir." intro="Étudiant ou mentor, connecte-toi ici : tu arrives directement dans ton espace.">
      {mentor && (
        <p className="flex items-center gap-3 rounded-[14px] bg-sable p-3 text-[15px]/[21px]">
          <Avatar nom={mentor.nom} photo={mentor.photo} />
          <span>
            Connecte-toi pour écrire à <strong>{mentor.nom}</strong>.
          </span>
        </p>
      )}
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const email = String(f.get("email") ?? "");
          if (SERVEUR) return void envoyer("connexion", { email, mot_de_passe: f.get("mot_de_passe") });
          router.push(mentor ? "/espace-etudiant/messages" : espaceSelonRole(email));
        }}
      >
        <AvecGoogle lien={mentor ? "/espace-etudiant/messages" : "/tableau-de-bord"} />
        <Champ nom="Adresse e-mail" cle="email" type="email" exemple="toi@exemple.com" requis={SERVEUR} />
        <Champ nom="Mot de passe" cle="mot_de_passe" type="password" exemple="••••••••" requis={SERVEUR} />
        <MotDePasseOublie />
        {erreur}
        <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
          Se connecter
        </Bouton>
      </form>
    </Cadre>
  );
}

/** Titre de l’étape d’inscription. */
function Etape({ n }: { n: 1 | 2 }) {
  return <p className="text-[14px]/[19px] font-bold text-brique">{`Étape ${n} sur 2`}</p>;
}

/** Étape 1 : Google, ou e-mail et mot de passe. L’étape 2 dépend du rôle. */
export function Inscription({ role = "etudiant" }: { role?: Role }) {
  const router = useRouter();
  const { envoyer, erreur, occupe } = useEnvoi();
  const [mdp, setMdp] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const suite = role === "mentor" ? "/inscription/mentor/dossier" : "/inscription/profil";
  return (
    <Cadre
      page="inscription"
      role={role}
      titre={role === "mentor" ? "Deviens mentor." : "Embarque avec nous."}
      intro={role === "mentor" ? "Crée ton compte, puis envoie ton dossier. L’équipe Lisungi le vérifie avant d’ouvrir ton espace." : "Crée ton compte pour écrire à un mentor et réserver tes séances."}
    >
      <Etape n={1} />
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (mdp !== confirmation) return;
          if (SERVEUR) return void envoyer("inscription", { role, email: new FormData(e.currentTarget).get("email"), mot_de_passe: mdp });
          router.push(suite);
        }}
      >
        <AvecGoogle lien={`${suite}?via=google`} />
        <Champ nom="Adresse e-mail" cle="email" type="email" exemple="toi@exemple.com" requis />
        <MotDePasse nom="Mot de passe" valeur={mdp} changer={setMdp} aide="8 caractères minimum" />
        <MotDePasse nom="Confirme le mot de passe" valeur={confirmation} changer={setConfirmation} erreur={confirmation !== "" && confirmation !== mdp ? "Les deux mots de passe sont différents." : undefined} />
        {erreur}
        <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
          Continuer
        </Bouton>
      </form>
    </Cadre>
  );
}

/** Case obligatoire à la fin de chaque inscription. */
export function AccepterPolitique() {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[14px]/[21px]">
      <input type="checkbox" name="politique" value="1" required className="mt-[2px] size-[18px] shrink-0 cursor-pointer accent-corail" />
      <span>
        J’accepte la{" "}
        <Link href="/confidentialite" className="font-semibold text-brique underline underline-offset-2">
          politique de confidentialité
        </Link>{" "}
        et les{" "}
        <Link href="/confidentialite#conditions" className="font-semibold text-brique underline underline-offset-2">
          conditions d’utilisation
        </Link>
        .
      </span>
    </label>
  );
}

/** Étape 2, la même par e-mail ou par Google. Google donne déjà le nom, le prénom et l’e-mail. */
export function CompleterProfil() {
  const router = useRouter();
  const google = useSearchParams().get("via") === "google" && !SERVEUR;
  const { envoyer, erreur, occupe } = useEnvoi();
  return (
    <Cadre titre="Parle-nous de toi." intro="Encore quelques informations et ton compte est prêt.">
      <Etape n={2} />
      {google && (
        <p className="rounded-[14px] bg-sable p-[14px] text-[15px]/[21px]">{"Tu continues avec Google : naomie@exemple.com. Vérifie ton nom et complète le reste."}</p>
      )}
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (SERVEUR) return void envoyer("profil", Object.fromEntries(new FormData(e.currentTarget)));
          router.push("/tableau-de-bord");
        }}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <Champ nom="Prénom" cle="prenom" exemple="Ton prénom" valeur={google ? "Naomie" : undefined} requis />
          <Champ nom="Nom" cle="nom" exemple="Ton nom" valeur={google ? "Mavoungou" : undefined} requis />
          <Liste nom="Nationalité" cle="nationalite" options={PAYS} invite="Choisis ton pays" />
          <Liste nom="Au Maroc depuis" cle="au_maroc_depuis" options={ANNEES} invite="Choisis l’année" />
          <Liste nom="Filière" cle="filiere" options={FILIERES} invite="Choisis ta filière" />
          <Liste nom="Ville au Maroc" cle="ville" options={["Rabat", "Casablanca", "Fès", "Marrakech", "Autre ville"]} />
        </div>
        <AccepterPolitique />
        {erreur}
        <Bouton type="submit" disabled={occupe} className="justify-center px-6 py-[15px] text-[16px]/[19px]!">
          Créer mon compte
        </Bouton>
      </form>
    </Cadre>
  );
}
