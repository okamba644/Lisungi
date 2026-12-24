import type { ReactNode } from "react";
import { Garde } from "@/components/Session";

/** Remonté à chaque changement de page : le contenu entre en douceur. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="entree"><Garde>{children}</Garde></div>;
}
