"use client";

import { useState } from "react";
import { Bouton } from "./ui";

/** Bouton dont l'action a besoin du serveur (facture, publication…) : prévient au lieu de ne rien faire. */
export function ActionAVenir({ children, message, ...bouton }: { children: string; message: string; style?: "plein" | "carre"; className?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Bouton {...bouton} onClick={() => setVisible(true)}>
        {children}
      </Bouton>
      <span role="status" className={visible ? "text-[13px]/[18px] text-doux" : "sr-only"}>
        {visible ? message : ""}
      </span>
    </>
  );
}
