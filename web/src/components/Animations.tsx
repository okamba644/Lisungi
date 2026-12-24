"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "@/components/Image";

const rang = (n: number) => ({ "--rang": n }) as CSSProperties;

/** Le contenu apparaît quand on arrive dessus en descendant. Sans JavaScript, il est visible tout de suite. */
export function Apparait({ children, n = 0, de = "bas", className = "" }: { children: ReactNode; n?: number; de?: "bas" | "gauche" | "droite" | "zoom"; className?: string }) {
  const zone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const z = zone.current;
    if (!z) return;
    const guet = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      z.classList.add("vu");
      guet.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    guet.observe(z);
    return () => guet.disconnect();
  }, []);
  return <div ref={zone} style={rang(n)} className={`apparait apparait-${de} ${className}`}>{children}</div>;
}

/** Un titre qui se construit mot après mot. */
export function Mots({ children, depart = 0 }: { children: string; depart?: number }) {
  return children.split(" ").map((m, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="mot-cache"><span className="mot" style={rang(depart + i)}>{m}</span></span>
    </span>
  ));
}

const AVION = "M114 33.5H117L124.5 21.5H132.75C133.995 21.5 135 20.495 135 19.25C135 18.005 133.995 17 132.75 17H124.5L117 5H114L117.75 17H109.5L107.25 14H105L106.5 19.25L105 24.5L107.25 24.5L109.5 21.5H117.75L114 33.5Z";
export function Avion({ className = "" }: { className?: string }) {
  return <svg viewBox="104 4 32 31" width="34" height="33" aria-hidden className={className}><path d={AVION} fill="currentColor" /></svg>;
}

/** Ouverture du site : le rideau s’écarte, une seule fois par visite. Il ne bloque jamais les clics. */
export function Rideau() {
  useEffect(() => {
    const t = setTimeout(() => {
      document.documentElement.classList.add("deja-ouvert");
      try {
        sessionStorage.setItem("lisungi-ouvert", "1");
      } catch {}
    }, 2600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div aria-hidden className="rideau pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="rideau-haut absolute inset-x-0 top-0 h-1/2 bg-prune" />
      <div className="rideau-bas absolute inset-x-0 bottom-0 h-1/2 bg-prune" />
      <div className="rideau-coeur absolute inset-0 flex flex-col items-center justify-center gap-5 text-white">
        <div className="flex items-center gap-3">
          <Image src="/images/logo-lisungi.svg" alt="" width={64} height={64} priority />
          <span className="titre text-[52px]/[60px]">Lisungi</span>
        </div>
        <div className="relative h-[34px] w-[260px] text-saumon">
          <span className="rideau-ligne absolute inset-x-0 top-1/2 border-t-[3px] border-dotted border-saumon/70" />
          <Avion className="rideau-avion absolute top-0 left-0" />
        </div>
      </div>
    </div>
  );
}

/** Bandeau qui défile sans fin. Il s’arrête quand on passe la souris dessus. */
export function Defile({ mots }: { mots: string[] }) {
  return (
    <div className="defile overflow-hidden bg-prune py-4 text-white lg:py-5">
      <p className="sr-only">{mots.join(", ")}</p>
      <div aria-hidden className="defile-piste flex w-max">
        {[0, 1].map((k) => (
          <ul key={k} className={`flex shrink-0 items-center ${k ? "defile-double" : ""}`}>
            {mots.map((m) => (
              <li key={m} className="flex items-center gap-6 pr-6 lg:gap-9 lg:pr-9">
                <span className="titre text-[22px]/[28px] whitespace-nowrap lg:text-[30px]/[36px]">{m}</span>
                <Avion className="size-5 text-saumon" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Questions qui s’ouvrent et se ferment en douceur, une à la fois. */
export function Questions({ liste }: { liste: { q: string; r: string }[] }) {
  const [ouverte, setOuverte] = useState<number | null>(0);
  return (
    <ul className="flex flex-col gap-3">
      {liste.map((x, i) => {
        const oui = ouverte === i;
        return (
          <li key={x.q} className={`rounded-[20px] border transition-colors duration-300 ${oui ? "border-saumon bg-white" : "border-ligne bg-white/60 hover:bg-white"}`}>
            <h3>
              <button type="button" aria-expanded={oui} aria-controls={`reponse-${i}`} onClick={() => setOuverte(oui ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-[18px] text-left text-[18px]/[24px] font-bold lg:px-7 lg:text-[20px]/[27px]">
                {x.q}
                <span aria-hidden className={`relative flex size-9 shrink-0 items-center justify-center rounded-full transition duration-300 ${oui ? "rotate-45 bg-corail text-white" : "bg-rose text-brique"}`}>
                  <span className="absolute h-[2.5px] w-[15px] rounded-full bg-current" />
                  <span className="absolute h-[15px] w-[2.5px] rounded-full bg-current" />
                </span>
              </button>
            </h3>
            <div id={`reponse-${i}`} inert={!oui} className={`grid transition-[grid-template-rows,opacity] duration-400 ease-out motion-reduce:transition-none ${oui ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <p className="max-w-[68ch] overflow-hidden px-5 text-[16px]/[25px] text-doux lg:px-7">{x.r}<span className="block h-5" /></p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
