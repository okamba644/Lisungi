const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

const lire = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return { jour: JOURS[d.getUTCDay()], n: d.getUTCDate(), m: d.getUTCMonth(), a: d.getUTCFullYear() };
};

/** Mar. 12 janv. */
export const dateCourte = (iso: string) => {
  const { jour, n, m } = lire(iso);
  return `${jour.slice(0, 3)}. ${n} ${MOIS_COURTS[m]}`;
};

/** Mar. 12 janvier */
export const dateMoyenne = (iso: string) => {
  const { jour, n, m } = lire(iso);
  return `${jour.slice(0, 3)}. ${n} ${MOIS[m]}`;
};

/** Mardi 12 janvier 2027 */
export const dateLongue = (iso: string) => {
  const { jour, n, m, a } = lire(iso);
  return `${jour} ${n} ${MOIS[m]} ${a}`;
};

/** 18:00 → 19:00 */
export const heureSuivante = (h: string) => {
  const [hh, mm] = h.split(":").map(Number);
  return `${String((hh + 1) % 24).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

/** 7 ans au Maroc */
export const annees = (n: number) => (n < 1 ? "Arrivé cette année" : `${n} ${n > 1 ? "ans" : "an"} au Maroc`);
