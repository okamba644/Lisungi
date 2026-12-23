"use client";

import { annoncer } from "./Annonce";
import { Bouton } from "./ui";

/** Bouton dont l’action a besoin du serveur (facture, fichier…) : prévient au lieu de ne rien faire. */
export function ActionAVenir({ children, message, ...bouton }: { children: string; message: string; style?: "plein" | "carre" | "contour"; className?: string }) {
  return (
    <Bouton {...bouton} onClick={() => annoncer(message)}>
      {children}
    </Bouton>
  );
}
