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

/** Trajet en pointillés avec l'avion, sur le billet du pied de page. */
export function Trajet({ large, className = "" }: { large: number; className?: string }) {
  const milieu = large / 2;
  const points = [];
  for (let x = 2; x <= milieu - 28; x += 10) points.push(x, large - x);
  return (
    <svg width={large} height="40" viewBox={`0 0 ${large} 40`} aria-hidden className={`shrink-0 text-corail ${className}`}>
      {points.map((x) => (
        <rect key={x} x={x - 2} y="18.5" width="4" height="3" rx="1.5" fill="currentColor" />
      ))}
      <path d={AVION} transform={`translate(${milieu - 120} 0)`} fill="currentColor" />
    </svg>
  );
}
