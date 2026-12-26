import type { Conge } from "./conges";

let requete: Promise<Conge[]> | undefined;

/** Congés en cours et à venir. En cas de panne, le site reste en mode normal. */
export function chargerConges(): Promise<Conge[]> {
  requete ??= fetch("/api/conges")
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []);
  return requete;
}
