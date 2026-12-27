/** Arrêté préfectoral en vigueur. La copie signée est hébergée dans public/documents/. */
export const arrete = {
  annee: 2026,
  reference: "APDDPP-26-0033",
  date: "11 février 2026",
  url: "/documents/arrete-prefectoral-taxis-vendee-2026.pdf",
};

// Tarifs maximums TTC de l'arrêté préfectoral (articles 2 et 3). À mettre à jour
// chaque année : tous les prix du site en découlent.
// L'arrêté autorise aussi 4 € par passager dès le cinquième : non facturé, donc absent du site.
export const taxiTariffs = {
  pickup: 2.96,
  minimum: 8,
  hourly: 29.64,
  perKilometre: { A: 1.10, B: 1.65, C: 2.20, D: 3.30 },
  extraLuggage: 2,
};

/** Prix d'une course au compteur, prise en charge incluse, hors attente, péage et suppléments. */
export const prixCourse = (km: number, tarif: keyof typeof taxiTariffs.perKilometre) =>
  Math.max(taxiTariffs.minimum, taxiTariffs.pickup + km * taxiTariffs.perKilometre[tarif]);

export const formatEuros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
}).format;
