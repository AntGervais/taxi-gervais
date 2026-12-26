import { ajouterJours, aujourdhui, estDateValide } from "../../src/lib/conges";
import { json, verifierAcces } from "../lib/auth";
import { enregistrerConges, lireConges } from "../lib/stockage";

export default async (req: Request) => {
  const refus = await verifierAcces(req);
  if (refus) return refus;

  const conges = await lireConges();
  if (req.method === "GET") return json(conges);

  const corps = await req.json().catch(() => null);
  const debut: unknown = corps?.debut;

  if (req.method === "DELETE")
    return json(await enregistrerConges(conges.filter((c) => c.debut !== debut)));

  const fin: unknown = corps?.fin;
  if (!estDateValide(debut) || !estDateValide(fin))
    return json({ erreur: "Indiquez une date de début et une date de fin." }, 400);
  if (fin < debut)
    return json({ erreur: "La fin doit être après le début." }, 400);
  if (fin < aujourdhui())
    return json({ erreur: "Ces dates sont déjà passées." }, 400);
  if (fin > ajouterJours(debut, 366))
    return json({ erreur: "Un congé ne peut pas dépasser un an." }, 400);

  return json(await enregistrerConges([...conges, { debut, fin }]));
};

export const config = {
  path: "/api/admin/conges",
  method: ["GET", "POST", "DELETE"],
};
