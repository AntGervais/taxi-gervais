// Logique des congés partagée entre le site, la page admin et les fonctions Netlify.
// Les dates sont des chaînes AAAA-MM-JJ : elles se comparent directement avec < et >.

export interface Conge {
  debut: string;
  /** Dernier jour de congé, inclus. */
  fin: string;
}

export interface EtatConges {
  conges: Conge[];
  /** Nombre de jours d'annonce avant un congé (0 : seulement pendant). */
  joursAnnonce: number;
}

export const JOURS_ANNONCE_DEFAUT = 14;
export const JOURS_ANNONCE_MAX = 365;

const formatParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const aujourdhui = () => formatParis.format(new Date());

export function ajouterJours(date: string, jours: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

export function estDateValide(valeur: unknown): valeur is string {
  if (typeof valeur !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valeur))
    return false;
  const d = new Date(`${valeur}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(valeur);
}

/** Trie les congés et réunit ceux qui se chevauchent ou se suivent. */
export function fusionner(conges: Conge[]): Conge[] {
  const resultat: Conge[] = [];
  for (const c of [...conges].sort((a, b) => a.debut.localeCompare(b.debut))) {
    const dernier = resultat.at(-1);
    if (dernier && c.debut <= ajouterJours(dernier.fin, 1)) {
      if (c.fin > dernier.fin) dernier.fin = c.fin;
    } else {
      resultat.push({ debut: c.debut, fin: c.fin });
    }
  }
  return resultat;
}

export const congeLe = (conges: Conge[], date: string) =>
  conges.find((c) => c.debut <= date && date <= c.fin);

/** « 5 janvier », « 1er mai », avec l'année si ce n'est pas l'année en cours. */
export function formaterDate(date: string) {
  const [annee, , jour] = date.split("-");
  const mois = new Date(`${date}T00:00:00Z`).toLocaleDateString("fr-FR", {
    month: "long",
    timeZone: "UTC",
  });
  const texte = `${jour === "01" ? "1er" : Number(jour)} ${mois}`;
  return annee === aujourdhui().slice(0, 4) ? texte : `${texte} ${annee}`;
}

/** « le 5 janvier » ou « du 5 janvier au 12 janvier inclus ». */
export const formaterPeriode = ({ debut, fin }: Conge) =>
  debut === fin
    ? `le ${formaterDate(debut)}`
    : `du ${formaterDate(debut)} au ${formaterDate(fin)} inclus`;
