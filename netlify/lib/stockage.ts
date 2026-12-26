import { getStore } from "@netlify/blobs";
import {
  aujourdhui,
  fusionner,
  JOURS_ANNONCE_DEFAUT,
  type Conge,
  type EtatConges,
} from "../../src/lib/conges";

const CLE_LISTE = "liste";
const CLE_ANNONCE = "jours-annonce";
const store = () => getStore({ name: "conges", consistency: "strong" });

/** Congés en cours et à venir (les congés terminés sont ignorés) et réglage. */
export async function lireEtat(): Promise<EtatConges> {
  const [conges, joursAnnonce] = (await Promise.all([
    store().get(CLE_LISTE, { type: "json" }),
    store().get(CLE_ANNONCE, { type: "json" }),
  ])) as [Conge[] | null, number | null];
  const jour = aujourdhui();
  return {
    conges: (conges ?? []).filter((c) => c.fin >= jour),
    joursAnnonce: joursAnnonce ?? JOURS_ANNONCE_DEFAUT,
  };
}

export async function enregistrerConges(conges: Conge[]): Promise<Conge[]> {
  const liste = fusionner(conges);
  await store().setJSON(CLE_LISTE, liste);
  return liste;
}

export const enregistrerJoursAnnonce = (jours: number) =>
  store().setJSON(CLE_ANNONCE, jours);
