export const taxiTariffs = {
  pickup: 2.96,
  minimum: 8,
  hourly: 29.64,
  perKilometre: { A: 1.10, B: 1.65, C: 2.20, D: 3.30 },
};

export const formatEuros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
}).format;
