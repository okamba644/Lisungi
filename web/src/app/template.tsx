import type { ReactNode } from "react";

/** Remonté à chaque changement de page : le contenu entre en douceur. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="entree">{children}</div>;
}
