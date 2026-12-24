import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagerieReelle } from "@/components/MessagerieReelle";
import { SERVEUR } from "@/lib/serveur";
import { CadreEspace, MENU_ETUDIANT } from "@/components/Espace";
import { Messagerie } from "@/components/Messagerie";
import { FILS_ETUDIANT } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  if (SERVEUR) return <Suspense><MessagerieReelle role="etudiant" /></Suspense>;
  return (
    <CadreEspace titre="Espace étudiant" menu={MENU_ETUDIANT} actif="Messages">
      <Messagerie fils={FILS_ETUDIANT} />
    </CadreEspace>
  );
}
