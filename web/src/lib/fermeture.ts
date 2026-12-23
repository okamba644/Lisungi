import { useEffect, type RefObject } from "react";

/** Ferme un menu ouvert quand on clique ailleurs ou qu’on appuie sur Échap. */
export function useFermeture(zone: RefObject<HTMLElement | null>, ouvert: boolean, fermer: () => void) {
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => !zone.current?.contains(e.target as Node) && fermer();
    const echap = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("keydown", echap);
    };
  });
}
