import type { Metadata } from "next";
import { Bientot } from "@/components/AccueilReel";
import { MessagesReel } from "@/components/AdminReel";
import { SERVEUR } from "@/lib/serveur";

export const metadata: Metadata = { title: "Messages reçus", robots: { index: false } };

export default function Page() {
  return SERVEUR ? <MessagesReel /> : <Bientot titre="Messages reçus" />;
}
