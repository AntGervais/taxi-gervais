import { listeTrajets } from "./trajets";

export interface PageInfo {
  /** Nom court affiché dans le fil d'Ariane. */
  nom: string;
  /** Chemin de la page parente (l'accueil est implicite). */
  parent?: string;
  /** Service décrit par la page, repris dans les données structurées. */
  service?: { type: string; zones: string[] };
}

const VENDEE = "/taxi-vendee/";

export const pages: Record<string, PageInfo> = {
  "/tarifs/": { nom: "Tarifs" },
  "/disponibilite-24h/": {
    nom: "Taxi 24h/24",
    service: { type: "Taxi 24h/24 sur réservation", zones: ["La Roche-sur-Yon", "Vendée"] },
  },
  "/transport-medical-cpam/": {
    nom: "Transport médical CPAM",
    service: { type: "Transport médical en taxi conventionné CPAM", zones: ["La Roche-sur-Yon", "Vendée"] },
  },
  "/taxi-professionnel-entreprise/": {
    nom: "Taxi pour entreprises",
    service: { type: "Transport professionnel en taxi", zones: ["La Roche-sur-Yon", "Vendée"] },
  },
  "/taxi-8-places-transport-groupe/": {
    nom: "Taxi 8 places",
    service: { type: "Transport de groupe en taxi 8 places", zones: ["La Roche-sur-Yon", "Vendée"] },
  },
  "/taxi-gare-aeroport-nantes/": {
    nom: "Gare et aéroport de Nantes",
    service: { type: "Transfert en taxi vers les gares et aéroports", zones: ["La Roche-sur-Yon", "Nantes"] },
  },
  "/taxi-rapatriement-panne-longue-distance/": {
    nom: "Rapatriement après une panne",
    service: { type: "Rapatriement en taxi longue distance", zones: ["Vendée", "France"] },
  },
  "/taxi-nantes/": {
    nom: "Taxi Nantes",
    service: { type: "Taxi entre La Roche-sur-Yon et Nantes", zones: ["La Roche-sur-Yon", "Nantes"] },
  },
  [VENDEE]: {
    nom: "Taxi Vendée",
    service: { type: "Taxi en Vendée", zones: ["Vendée"] },
  },
  ...Object.fromEntries(
    listeTrajets.map(({ href, nom }) => [
      href,
      {
        nom: `Taxi ${nom}`,
        parent: VENDEE,
        service: { type: `Taxi entre La Roche-sur-Yon et ${nom}`, zones: ["La Roche-sur-Yon", nom] },
      },
    ]),
  ),
};

const normaliser = (chemin: string) => (chemin.endsWith("/") ? chemin : `${chemin}/`);

export const infoPage = (chemin: string): PageInfo | undefined => pages[normaliser(chemin)];

/** Fil d'Ariane complet, de l'accueil à la page. Vide si la page n'est pas répertoriée. */
export function filAriane(chemin: string) {
  const href = normaliser(chemin);
  const page = pages[href];
  if (!page) return [];
  const parent = page.parent ? [{ nom: pages[page.parent].nom, href: page.parent }] : [];
  return [{ nom: "Accueil", href: "/" }, ...parent, { nom: page.nom, href }];
}
