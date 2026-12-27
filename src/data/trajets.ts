import { prixCourse } from "./taxi-tariffs";

// Trajets au départ de la place Napoléon à La Roche-sur-Yon : source unique des
// distances, durées et prix du site. Les kilomètres suivent l'itinéraire routier le
// plus rapide jusqu'au centre de la commune ; les prix se déduisent du barème
// préfectoral avec retour à vide (tarif C de jour, D la nuit, le dimanche et les jours fériés).
const creerTrajet = (nom: string, km: number, duree: string) => ({
  nom,
  km,
  duree,
  distance: `~${km} km`,
  prix: Math.round(prixCourse(km, "C")),
  prixNuit: Math.round(prixCourse(km, "D")),
});

export const trajets = {
  "/taxi-les-sables-d-olonne/": creerTrajet("Les Sables-d'Olonne", 38, "30 à 40 minutes"),
  "/taxi-talmont-saint-hilaire/": creerTrajet("Talmont-Saint-Hilaire", 30, "30 à 40 minutes"),
  "/taxi-jard-sur-mer/": creerTrajet("Jard-sur-Mer", 39, "40 à 50 minutes"),
  "/taxi-la-tranche-sur-mer/": creerTrajet("La Tranche-sur-Mer", 41, "40 à 50 minutes"),
  "/taxi-la-faute-sur-mer/": creerTrajet("La Faute-sur-Mer", 49, "50 à 60 minutes"),
  "/taxi-l-aiguillon-sur-mer/": creerTrajet("L'Aiguillon-sur-Mer", 50, "45 à 55 minutes"),
  "/taxi-saint-gilles-croix-de-vie/": creerTrajet("Saint-Gilles-Croix-de-Vie", 46, "40 à 50 minutes"),
  "/taxi-challans/": creerTrajet("Challans", 42, "45 à 55 minutes"),
  "/taxi-saint-jean-de-monts/": creerTrajet("Saint-Jean-de-Monts", 61, "50 à 60 minutes"),
  "/taxi-noirmoutier/": creerTrajet("Noirmoutier", 81, "1h10 à 1h20"),
  "/taxi-puy-du-fou/": creerTrajet("Puy du Fou", 63, "45 à 50 minutes"),
};

export const trajetsNantes = {
  aeroport: creerTrajet("Aéroport Nantes Atlantique", 73, "environ 1h"),
  gare: creerTrajet("Gare de Nantes", 69, "environ 1h"),
};

export const trajetHopital = creerTrajet("Centre hospitalier départemental", 5, "environ 10 minutes");

export const listeTrajets = Object.entries(trajets).map(([href, trajet]) => ({ href, ...trajet }));
