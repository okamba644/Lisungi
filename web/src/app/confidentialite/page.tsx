import type { Metadata } from "next";

export const metadata: Metadata = { title: "Politique de confidentialité" };

/* Texte de travail : à relire et compléter avant la mise en ligne. */
const PARTIES = [
  { titre: "Ce que nous gardons", texte: "Ton nom, ton adresse e-mail, ta photo si tu en ajoutes une, ton pays, ta ville, tes séances, tes factures et tes messages." },
  { titre: "Pourquoi", texte: "Pour créer ton compte, te mettre en relation avec un mentor, organiser tes séances et t’envoyer tes factures." },
  { titre: "Qui peut voir tes informations", texte: "Ton mentor voit ton prénom, ta photo et vos échanges. Tes messages privés ne sont lus que par les personnes de la conversation. L’équipe Lisungi voit l’activité du site, pas le contenu des messages." },
  { titre: "Tes choix", texte: "Tu peux modifier tes informations, demander une copie de tes données ou supprimer ton compte à tout moment, depuis les paramètres." },
];

export default function Page() {
  return (
    <article className="contenu flex flex-col gap-6 py-[22px] lg:py-[45px]">
      <h1 className="titre text-[37px]/[39px] lg:text-[52px]/[55px]">Politique de confidentialité</h1>
      <div className="flex max-w-[70ch] flex-col gap-6">
        {PARTIES.map((p) => (
          <section key={p.titre} className="flex flex-col gap-2">
            <h2 className="titre text-[23px]/[31px]">{p.titre}</h2>
            <p className="text-[16px]/[25px] text-doux">{p.texte}</p>
          </section>
        ))}
        <section id="conditions" className="flex flex-col gap-2">
          <h2 className="titre text-[23px]/[31px]">Conditions d’utilisation</h2>
          <p className="text-[16px]/[25px] text-doux">Reste respectueux, donne de vraies informations et préviens l’autre personne si tu ne peux pas venir à une séance.</p>
        </section>
      </div>
    </article>
  );
}
