import type { CSSProperties } from "react";

/** Icônes exportées des maquettes. Elles prennent la couleur du texte (currentColor). */
const TRACES = {
  fleche: { t: 16, d: "M2.667 8H12.667M8.667 12L12.667 8L8.667 4" },
  retour: { t: 16, d: "M13.333 8H3.333M7.333 12L3.333 8L7.333 4" },
  bas: { t: 14, d: "M3.5 5.25L7 8.75L10.5 5.25" },
  recherche: { t: 20, d: "M13.333 13.334L17.5 17.5M15 9.167A5.833 5.833 0 1 1 3.333 9.167A5.833 5.833 0 0 1 15 9.167Z" },
  reglages: { t: 20, d: "M3.333 5.834H16.666M3.333 14.167H16.666M6.666 3.334V8.334M13.333 11.667V16.667" },
  lieu: {
    t: 16,
    d: "M13.334 6.667C13.334 10 8 14 8 14C8 14 2.667 10 2.667 6.667A5.333 5.333 0 0 1 13.334 6.667ZM10 6.667A2 2 0 1 1 6 6.667A2 2 0 0 1 10 6.667Z",
  },
  horloge: { t: 16, d: "M8 4.667V8L10 9.333M14 8A6 6 0 1 1 2 8A6 6 0 0 1 14 8Z" },
  message: { t: 16, d: "M2.667 3.334H13.334V11.334H6.667L3.334 14V11.334H2.667V3.334Z" },
  espace: { t: 20, d: "M3.5 3.5H8.5V8.5H3.5ZM11.5 3.5H16.5V8.5H11.5ZM3.5 11.5H8.5V16.5H3.5ZM11.5 11.5H16.5V16.5H11.5Z" },
  langue: { t: 20, d: "M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10ZM3.4 7.7H16.6M3.4 12.3H16.6M10 3C12 5 12.8 7.4 12.8 10S12 15 10 17C8 15 7.2 12.6 7.2 10S8 5 10 3Z" },
  bouclier: { t: 20, d: "M10 2.8L16 5V9.6C16 13.2 13.5 15.9 10 17.2C6.5 15.9 4 13.2 4 9.6V5ZM7.4 9.9L9.2 11.7L12.7 8.2" },
  document: { t: 20, d: "M5 3H11.5L15 6.5V17H5ZM11.5 3V6.5H15M7.5 10H12.5M7.5 13H12.5" },
  sortie: { t: 20, d: "M8 3.5H4V16.5H8M8 10H16.5M13.3 6.8L16.5 10L13.3 13.2" },
  cloche: { t: 20, d: "M5 8.5A5 5 0 0 1 15 8.5V12L16.5 14.5H3.5L5 12ZM8.2 17H11.8" },
  valide: { t: 20, d: "M4.5 10.5L8.3 14.2L15.5 6.5" },
  croix: { t: 20, d: "M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10ZM7.7 7.7L12.3 12.3M12.3 7.7L7.7 12.3" },
  facture: { t: 20, d: "M5 3H15V17L12.5 15.4L10 17L7.5 15.4L5 17ZM8 7H12M8 10.5H12" },
  calendrier: { t: 20, d: "M3.5 5H16.5V16.5H3.5ZM3.5 8.7H16.5M7 3V6.3M13 3V6.3" },
  photo: { t: 20, d: "M3 6.5H6.2L7.5 4.5H12.5L13.8 6.5H17V15.5H3ZM12.8 10.8A2.8 2.8 0 1 1 7.2 10.8A2.8 2.8 0 0 1 12.8 10.8Z" },
} as const;

export function Icone({ nom, className = "" }: { nom: keyof typeof TRACES; className?: string }) {
  const { t, d } = TRACES[nom];
  return (
    <svg width={t} height={t} viewBox={`0 0 ${t} ${t}`} fill="none" aria-hidden className={`shrink-0 ${className}`}>
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const AVION =
  "M114 33.5H117L124.5 21.5H132.75C133.995 21.5 135 20.495 135 19.25C135 18.005 133.995 17 132.75 17H124.5L117 5H114L117.75 17H109.5L107.25 14H105L106.5 19.25L105 24.5L107.25 24.5L109.5 21.5H117.75L114 33.5Z";

/** Trajet en pointillés avec l'avion, sur le billet du pied de page. `avance` (0 à 1) place l'avion entre le départ et l'arrivée. */
export function Trajet({ large, avance = 0.5, className = "" }: { large: number; avance?: number; className?: string }) {
  const milieu = 22 + (large - 44) * avance;
  const points = [];
  for (let x = 2; x <= milieu - 28; x += 10) points.push(x);
  for (let x = large - 2; x >= milieu + 28; x -= 10) points.push(x);
  return (
    <svg width={large} height="40" viewBox={`0 0 ${large} 40`} aria-hidden className={`shrink-0 text-corail ${className}`}>
      {points.map((x) => (
        <rect key={x} x={x - 2} y="18.5" width="4" height="3" rx="1.5" fill="currentColor" />
      ))}
      <g className="avion" style={{ "--depart-avion": `${22 - milieu}px` } as CSSProperties}>
        <path d={AVION} transform={`translate(${milieu - 120} 0)`} fill="currentColor" />
      </g>
    </svg>
  );
}
