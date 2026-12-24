import type { ReactNode } from "react";

/** Recréé à chaque changement de page : le nouveau contenu s’ouvre en douceur. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-ouvre">{children}</div>;
}
