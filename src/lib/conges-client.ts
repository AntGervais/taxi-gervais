import { JOURS_ANNONCE_DEFAUT, type EtatConges } from "./conges";

const aucun: EtatConges = { conges: [], joursAnnonce: JOURS_ANNONCE_DEFAUT };
let requete: Promise<EtatConges> | undefined;

/** Congés en cours et à venir. En cas de panne, le site reste en mode normal. */
export function chargerConges(): Promise<EtatConges> {
  requete ??= fetch("/api/conges")
    .then((r) => (r.ok ? r.json() : aucun))
    .catch(() => aucun);
  return requete;
}
