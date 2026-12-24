import type { Metadata } from "next";
import { Suspense } from "react";
import { Bientot } from "@/components/AccueilReel";
import { CompteAdmin } from "@/components/CompteAdmin";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Gérer un compte", robots: { index: false } };

export default function Page() {
  return SERVEUR ? <Suspense><CompteAdmin /></Suspense> : <Bientot titre="Gérer un compte" />;
}
