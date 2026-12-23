import type { Metadata } from "next";
import { Suspense } from "react";
import { CompleterProfil } from "@/components/Acces";

export const metadata: Metadata = { title: "Compléter mon profil" };

export default function Page() {
  return (
    <Suspense>
      <CompleterProfil />
    </Suspense>
  );
}
