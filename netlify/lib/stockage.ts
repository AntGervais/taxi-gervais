import { getStore } from "@netlify/blobs";
import { aujourdhui, fusionner, type Conge } from "../../src/lib/conges";

const CLE = "liste";
const store = () => getStore({ name: "conges", consistency: "strong" });

/** Congés en cours et à venir (les congés terminés sont ignorés). */
export async function lireConges(): Promise<Conge[]> {
  const conges = (await store().get(CLE, { type: "json" })) as Conge[] | null;
  const jour = aujourdhui();
  return (conges ?? []).filter((c) => c.fin >= jour);
}

export async function enregistrerConges(conges: Conge[]): Promise<Conge[]> {
  const liste = fusionner(conges);
  await store().setJSON(CLE, liste);
  return liste;
}
