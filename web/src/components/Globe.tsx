"use client";

import { useEffect, useRef, useState } from "react";
import { geoDistance, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { Apparait } from "./Animations";
import { Icone } from "./Icones";
import Image from "./Image";

/** Nom, drapeau, longitude et latitude de la capitale. */
const PAYS: [string, string, number, number][] = [
  ["Afrique du Sud", "za", 28.2, -25.7], ["Algérie", "dz", 3.1, 36.7], ["Angola", "ao", 13.2, -8.8], ["Bénin", "bj", 2.6, 6.5],
  ["Botswana", "bw", 25.9, -24.7], ["Burkina Faso", "bf", -1.5, 12.4], ["Burundi", "bi", 29.9, -3.4], ["Cameroun", "cm", 11.5, 3.9],
  ["Cap-Vert", "cv", -23.5, 14.9], ["Centrafrique", "cf", 18.6, 4.4], ["Comores", "km", 43.3, -11.7], ["Congo-Brazzaville", "cg", 15.2, -4.2],
  ["Côte d’Ivoire", "ci", -5.3, 6.8], ["Djibouti", "dj", 43.1, 11.6], ["Égypte", "eg", 31.2, 30], ["Érythrée", "er", 38.9, 15.3],
  ["Eswatini", "sz", 31.1, -26.3], ["Éthiopie", "et", 38.7, 9], ["Gabon", "ga", 9.5, 0.4], ["Gambie", "gm", -16.6, 13.4],
  ["Ghana", "gh", -0.2, 5.6], ["Guinée", "gn", -13.6, 9.6], ["Guinée-Bissau", "gw", -15.6, 11.9], ["Guinée équatoriale", "gq", 8.8, 3.7],
  ["Kenya", "ke", 36.8, -1.3], ["Lesotho", "ls", 27.5, -29.3], ["Liberia", "lr", -10.8, 6.3], ["Libye", "ly", 13.2, 32.9],
  ["Madagascar", "mg", 47.5, -18.9], ["Malawi", "mw", 33.8, -14], ["Mali", "ml", -8, 12.6], ["Maroc", "ma", -6.8, 34],
  ["Maurice", "mu", 57.5, -20.2], ["Mauritanie", "mr", -16, 18.1], ["Mozambique", "mz", 32.6, -25.9], ["Namibie", "na", 17.1, -22.6],
  ["Niger", "ne", 2.1, 13.5], ["Nigeria", "ng", 7.5, 9.1], ["Ouganda", "ug", 32.6, 0.3], ["RDC", "cd", 15.4, -4.4],
  ["Rwanda", "rw", 30.1, -1.9], ["Sao Tomé-et-Principe", "st", 6.7, 0.3], ["Sénégal", "sn", -17.4, 14.7], ["Seychelles", "sc", 55.5, -4.6],
  ["Sierra Leone", "sl", -13.2, 8.5], ["Somalie", "so", 45.3, 2], ["Soudan", "sd", 32.5, 15.6], ["Soudan du Sud", "ss", 31.6, 4.9],
  ["Tanzanie", "tz", 35.7, -6.2], ["Tchad", "td", 15, 12.1], ["Togo", "tg", 1.2, 6.1], ["Tunisie", "tn", 10.2, 36.8],
  ["Zambie", "zm", 28.3, -15.4], ["Zimbabwe", "zw", 31, -17.8],
];
type Point = [number, number];
const MAROC: Point = [-6.8, 34];
const position = (i: number): Point => [PAYS[i][2], PAYS[i][3]];
const DUREE = 3400;
const douceur = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const borne = (n: number) => Math.min(1, Math.max(0, n));

/** Un globe qui tourne de pays en pays. À chaque fois, un avion part de la capitale et rejoint le Maroc. */
export function Globe() {
  const toile = useRef<HTMLCanvasElement>(null);
  const [actuel, setActuel] = useState(7);
  const [pause, setPause] = useState(false);
  const etat = useRef({ actuel: 7, pause: false, debut: 0, visible: false, relancer: () => {} });

  const choisir = (i: number) => {
    const n = (i + PAYS.length) % PAYS.length;
    etat.current.actuel = n;
    etat.current.debut = performance.now();
    setActuel(n);
    etat.current.relancer();
  };
  const choix = useRef(choisir);
  useEffect(() => { choix.current = choisir; });

  useEffect(() => {
    const c = toile.current!;
    const e = etat.current;
    const x = c.getContext("2d")!;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)");
    const projection = geoOrthographic().clipAngle(90).precision(0.4);
    const dessin = geoPath(projection, x);
    let terres: { afrique: GeoPermissibleObjects; reste: GeoPermissibleObjects } | null = null;
    let image = 0, cote = 0, derniere = 0, prise: { x: number; y: number; bouge: boolean } | null = null, lache = 0;
    let vue: Point = [-60, 12];

    const mesurer = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cote = c.clientWidth;
      c.width = c.height = Math.round(cote * d);
      x.setTransform(d, 0, 0, d, 0, 0);
      projection.scale(cote * 0.46).translate([cote / 2, cote / 2]);
    };
    const visible = (p: Point) => geoDistance(p, [-projection.rotate()[0], -projection.rotate()[1]]) < Math.PI / 2;
    const rond = (p: Point, r: number, couleur: string) => {
      const q = projection(p);
      if (!q || !visible(p)) return;
      x.beginPath(); x.arc(q[0], q[1], r, 0, 7); x.fillStyle = couleur; x.fill();
    };

    const peindre = (t: number) => {
      const R = cote * 0.46, m = cote / 2;
      projection.rotate([-vue[0], -vue[1]]);
      x.clearRect(0, 0, cote, cote);
      const mer = x.createRadialGradient(m - R * 0.35, m - R * 0.4, R * 0.1, m, m, R);
      mer.addColorStop(0, "#7a3a6e"); mer.addColorStop(1, "#3b1235");
      x.beginPath(); x.arc(m, m, R, 0, 7); x.fillStyle = mer; x.fill();
      if (!terres) return;
      x.beginPath(); dessin(terres.reste); x.fillStyle = "rgb(255 255 255 / .16)"; x.fill();
      x.beginPath(); dessin(terres.afrique); x.fillStyle = "#f7a48f"; x.fill();
      PAYS.forEach((_, i) => i !== e.actuel && rond(position(i), Math.max(2, cote / 190), "#a92c17"));

      const depart = position(e.actuel);
      const vol = calme.matches ? 1 : douceur(borne((t - e.debut - 700) / 1700));
      const onde = calme.matches ? 0.5 : ((t - e.debut) % 1300) / 1300;
      rond(depart, 6 + onde * cote * 0.035, `rgb(59 18 53 / ${0.35 * (1 - onde)})`);
      if (PAYS[e.actuel][1] !== "ma") {
        // Le trajet s'élève au-dessus du globe, comme un vrai vol.
        const route = geoInterpolate(depart, MAROC);
        const haut = Math.min(0.2, geoDistance(depart, MAROC) * 0.16);
        const trace = Array.from({ length: 61 }, (_, i) => {
          const q = projection(route(i / 60))!, h = 1 + haut * Math.sin((Math.PI * i) / 60);
          return [m + (q[0] - m) * h, m + (q[1] - m) * h - R * haut * 0.6 * Math.sin((Math.PI * i) / 60)];
        });
        const n = Math.round(vol * 60);
        x.lineCap = "round"; x.lineWidth = Math.max(2, cote / 170);
        x.setLineDash([1, x.lineWidth * 2.4]); x.strokeStyle = "#3b1235";
        x.beginPath(); trace.slice(0, n + 1).forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); x.setLineDash([]);
        rond(MAROC, cote / 70, "#c8371f"); rond(MAROC, cote / 170, "#ffffff");
        const a = trace[Math.max(0, n - 1)], b = trace[Math.min(60, n + (n ? 0 : 1))], ici = trace[n];
        x.save(); x.translate(ici[0], ici[1]); x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
        const k = Math.max(0.75, cote / 520); x.scale(k, k);
        x.fillStyle = "#ffffff"; x.strokeStyle = "#3b1235"; x.lineWidth = 2.5; x.lineJoin = "round";
        const avion = new Path2D("M17 0c0 1.6-2 2.6-4.500 2.600H6L-1.500 14h-4L-1.800 2.600H-9L-12 6.500h-3L-13 0l-2-6.500h3L-9-2.600h7.200L-5.500-14h4L6-2.600h6.500C15-2.600 17-1.600 17 0Z");
        x.stroke(avion); x.fill(avion); x.restore();
      }
      rond(depart, Math.max(5, cote / 85), "#ffffff"); rond(depart, Math.max(3, cote / 130), "#c8371f");
    };

    const image1 = (t: number) => {
      image = 0;
      const dt = Math.min(60, t - derniere); derniere = t;
      const p = position(e.actuel);
      const cible: Point = [(p[0] + MAROC[0]) / 2 + 6, (p[1] + MAROC[1]) / 2 - 4];
      if (calme.matches) vue = cible;
      else if (!prise && t > lache) { const k = 1 - Math.exp(-dt / 420); vue = [vue[0] + (cible[0] - vue[0]) * k, vue[1] + (cible[1] - vue[1]) * k]; }
      peindre(t);
      if (calme.matches) return;
      if (!e.pause && !prise && t > lache && t - e.debut > DUREE) choix.current(e.actuel + 1);
      if (e.visible) image = image || requestAnimationFrame(image1);
    };
    e.relancer = () => { if (!image && e.visible) image = requestAnimationFrame(image1); };

    const taille = new ResizeObserver(() => { mesurer(); if (e.visible) peindre(performance.now()); });
    taille.observe(c);
    const vu = new IntersectionObserver(([o]) => {
      e.visible = o.isIntersecting;
      if (!e.visible) return;
      e.debut = derniere = performance.now();
      if (!terres) import("@/lib/globe-terres.json").then((m) => { terres = m.default as unknown as typeof terres; e.relancer(); }).catch(() => {});
      e.relancer();
    });
    vu.observe(c);

    const appuie = (v: PointerEvent) => { prise = { x: v.clientX, y: v.clientY, bouge: false }; c.setPointerCapture(v.pointerId); };
    const glisse = (v: PointerEvent) => {
      if (!prise) return;
      const dx = v.clientX - prise.x, dy = v.clientY - prise.y;
      if (!prise.bouge && Math.hypot(dx, dy) < 5) return;
      vue = [vue[0] - (dx * 125) / cote, Math.max(-60, Math.min(60, vue[1] + (dy * 125) / cote))];
      prise = { x: v.clientX, y: v.clientY, bouge: true };
      if (calme.matches) peindre(performance.now());
    };
    const relache = (v: PointerEvent) => {
      if (!prise) return;
      const bouge = prise.bouge; prise = null;
      if (bouge) { lache = performance.now() + 2500; return; }
      const r = c.getBoundingClientRect();
      let proche = -1, mieux = 28;
      PAYS.forEach((_, i) => {
        const q = projection(position(i)), d = q && visible(position(i)) ? Math.hypot(q[0] - v.clientX + r.left, q[1] - v.clientY + r.top) : 99;
        if (d < mieux) { mieux = d; proche = i; }
      });
      if (proche >= 0) { lache = 0; choix.current(proche); }
    };
    const annule = () => { prise = null; };
    c.addEventListener("pointerdown", appuie); c.addEventListener("pointermove", glisse); c.addEventListener("pointerup", relache); c.addEventListener("pointercancel", annule);
    return () => {
      cancelAnimationFrame(image); image = 0; e.visible = false; taille.disconnect(); vu.disconnect();
      c.removeEventListener("pointerdown", appuie); c.removeEventListener("pointermove", glisse); c.removeEventListener("pointerup", relache); c.removeEventListener("pointercancel", annule);
    };
  }, []);

  const [nom, code] = PAYS[actuel];
  const suivant = PAYS[(actuel + 1) % PAYS.length][1];
  const ROND = "flex size-11 items-center justify-center rounded-full border border-ligne bg-white text-prune transition hover:border-corail hover:text-corail";
  return (
    <section className="contenu flex flex-col gap-7 pt-[54px] lg:gap-10 lg:pt-[72px]">
      <Apparait>
        <h2 className="titre text-[32px]/[37px] lg:text-[50px]/[54px]">De toute l’Afrique, vers le Maroc.</h2>
      </Apparait>
      <div className="grid items-center gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <canvas ref={toile} role="img" aria-label="Globe : un avion relie chaque pays d’Afrique au Maroc" className="mx-auto aspect-square w-full max-w-[600px] cursor-grab touch-pan-y active:cursor-grabbing" />
        <div className="flex min-w-0 flex-col items-center gap-5 text-center lg:gap-7">
          <div key={code} className="pays-entre flex w-full flex-col items-center gap-5 lg:gap-7">
            <span className="relative block aspect-[4/3] w-[210px] overflow-hidden rounded-[18px] shadow-[0_26px_50px_-24px_rgb(59_18_53/0.6)] outline outline-1 -outline-offset-1 outline-prune/15 lg:w-[340px] lg:rounded-[26px]">
              <Image src={`/images/drapeaux/${code}.svg`} alt="" fill className="object-cover" />
            </span>
            <p className="titre flex min-h-[44px] items-center text-[34px]/[40px] text-balance lg:min-h-[58px] lg:text-[min(50px,3.4vw)]/[56px] lg:whitespace-nowrap">{nom}</p>
          </div>
          <Image src={`/images/drapeaux/${suivant}.svg`} alt="" width={4} height={3} className="sr-only" />
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Pays précédent" onClick={() => choisir(actuel - 1)} className={ROND}><Icone nom="fleche" className="rotate-180" /></button>
            <button type="button" aria-label={pause ? "Reprendre le défilement" : "Mettre en pause"} onClick={() => { etat.current.pause = !pause; setPause(!pause); }} className={ROND}>
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>{pause ? <path d="M4 2.500v11l9-5.500Z" /> : <path d="M4 2.500h3v11H4zM9 2.500h3v11H9z" />}</svg>
            </button>
            <button type="button" aria-label="Pays suivant" onClick={() => choisir(actuel + 1)} className={ROND}><Icone nom="fleche" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
