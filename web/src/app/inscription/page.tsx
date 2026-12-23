import type { Metadata } from "next";
import { Inscription } from "@/components/Acces";

export const metadata: Metadata = { title: "Créer un compte" };

export default function Page() {
  return <Inscription />;
}
