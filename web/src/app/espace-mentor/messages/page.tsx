import type { Metadata } from "next";
import { CadreEspace, MENU_MENTOR } from "@/components/Espace";
import { Messagerie } from "@/components/Messagerie";
import { FILS_MENTOR } from "@/lib/demo-espaces";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return (
    <CadreEspace titre="Espace mentor" menu={MENU_MENTOR} actif="Messages">
      <Messagerie fils={FILS_MENTOR} listeDabord />
    </CadreEspace>
  );
}
