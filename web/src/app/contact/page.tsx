import type { Metadata } from "next";
import { FormulaireContact } from "@/components/FormulaireContact";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <div className="contenu flex flex-col gap-6 py-[22px] lg:flex-row lg:items-start lg:gap-[72px] lg:pt-[45px] lg:pb-24">
      <div className="flex flex-col gap-[14px] lg:flex-1 lg:gap-5">
        <h1 className="titre text-[46px]/[48px] lg:text-[84px]/[84px]">Écris-nous.</h1>
        <p className="max-w-[36ch] text-[17px]/[25px] text-doux lg:text-[20px]/[30px]">
          Une question, un problème sur le site ou une idée ? L’équipe Lisungi te répond par e-mail.
        </p>
      </div>
      <FormulaireContact />
    </div>
  );
}
