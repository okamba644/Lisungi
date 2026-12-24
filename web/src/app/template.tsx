import type { ReactNode } from "react";
import { Garde } from "@/components/Session";

/** Recréé à chaque changement de page : ferme les pages privées, puis ouvre le contenu en douceur. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <Garde>
      <div className="page-ouvre">{children}</div>
    </Garde>
  );
}
