import Image from "@/components/Image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* ---------- Boutons ---------- */
const STYLES = {
  plein: "bg-corail text-white rounded-full hover:bg-brique",
  contour: "bg-white border border-ligne rounded-full hover:bg-rose",
  carre: "bg-white border border-ligne rounded-[10px] hover:bg-rose",
} as const;

type BoutonProps = {
  style?: keyof typeof STYLES;
  className?: string;
  children: ReactNode;
} & ({ href: string } | ({ href?: undefined } & Pick<ComponentProps<"button">, "onClick" | "type" | "disabled">));

/** Bouton ou lien. `whitespace-pre` garde le double espace avant « → », comme dans la maquette. */
export function Bouton({ style = "plein", className = "px-4 py-[11px]", children, ...reste }: BoutonProps) {
  const classes = `inline-flex shrink-0 items-center gap-[9px] whitespace-pre text-[14px]/[19px] font-semibold transition motion-safe:active:scale-[0.97] ${STYLES[style]} ${className}`;
  if (reste.href !== undefined)
    return (
      <Link href={reste.href} className={classes}>
        {children}
      </Link>
    );
  return (
    <button type="button" {...reste} className={classes}>
      {children}
    </button>
  );
}

/* ---------- Étiquettes ---------- */
const TONS = {
  rose: "bg-rose text-brique",
  sable: "bg-sable text-brique",
  plein: "bg-corail text-white",
  blanc: "bg-white text-brique",
  contour: "bg-white text-brique border border-ligne",
} as const;

export const classesEtiquette = (ton: keyof typeof TONS, taille = "px-[10px] py-[6px]") =>
  `inline-flex w-fit shrink-0 items-center rounded-full whitespace-pre text-[12px]/[16px] font-semibold ${TONS[ton]} ${taille}`;

export function Etiquette({ ton = "rose", taille, children }: { ton?: keyof typeof TONS; taille?: string; children: ReactNode }) {
  return <span className={classesEtiquette(ton, taille)}>{children}</span>;
}

/* ---------- Photos ---------- */
export function Portrait({ src, nom, taille, className = "rounded-full" }: { src: string; nom: string; taille: number; className?: string }) {
  return (
    <Image
      src={src}
      alt={`Portrait de ${nom}`}
      width={taille}
      height={taille}
      style={{ width: taille, height: taille }}
      className={`shrink-0 object-cover ${className}`}
    />
  );
}

/* ---------- En-tête des pages simples ---------- */
export function EnTetePage({ etiquette, taille, titre, intro, classeTitre, classeIntro }: {
  etiquette: string;
  taille: string;
  titre: string;
  intro: string;
  classeTitre: string;
  classeIntro: string;
}) {
  return (
    <>
      <Etiquette ton="sable" taille={taille}>{etiquette}</Etiquette>
      <h1 className={`titre ${classeTitre}`}>{titre}</h1>
      <p className={`text-doux ${classeIntro}`}>{intro}</p>
    </>
  );
}
