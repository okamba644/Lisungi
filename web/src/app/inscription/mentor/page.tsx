import type { Metadata } from "next";
import { Inscription } from "@/components/Acces";

export const metadata: Metadata = { title: "Devenir mentor" };

export default function Page() {
  return <Inscription role="mentor" />;
}
