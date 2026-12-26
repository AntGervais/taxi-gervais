import {
  ajouterJours,
  aujourdhui,
  estDateValide,
  JOURS_ANNONCE_MAX,
  type Conge,
} from "../../src/lib/conges";
import { json, verifierAcces } from "../lib/auth";
import {
  enregistrerConges,
  enregistrerJoursAnnonce,
  lireEtat,
} from "../lib/stockage";

export default async (req: Request) => {
  const refus = await verifierAcces(req);
  if (refus) return refus;

  const etat = await lireEtat();
  if (req.method === "GET") return json(etat);

  const enregistrer = async (conges: Conge[]) =>
    json({ ...etat, conges: await enregistrerConges(conges) });

  const corps = await req.json().catch(() => null);

  if (req.method === "PUT") {
    const joursAnnonce: unknown = corps?.joursAnnonce;
    if (
      typeof joursAnnonce !== "number" ||
      !Number.isInteger(joursAnnonce) ||
      joursAnnonce < 0 ||
      joursAnnonce > JOURS_ANNONCE_MAX
    )
      return json(
        { erreur: `Indiquez un nombre de jours entre 0 et ${JOURS_ANNONCE_MAX}.` },
        400
      );
    await enregistrerJoursAnnonce(joursAnnonce);
    return json({ ...etat, joursAnnonce });
  }

  const debut: unknown = corps?.debut;

  if (req.method === "DELETE")
    return enregistrer(etat.conges.filter((c) => c.debut !== debut));

  const fin: unknown = corps?.fin;
  if (!estDateValide(debut) || !estDateValide(fin))
    return json({ erreur: "Indiquez une date de début et une date de fin." }, 400);
  if (fin < debut)
    return json({ erreur: "La fin doit être après le début." }, 400);
  if (fin < aujourdhui())
    return json({ erreur: "Ces dates sont déjà passées." }, 400);
  if (fin > ajouterJours(debut, 366))
    return json({ erreur: "Un congé ne peut pas dépasser un an." }, 400);

  return enregistrer([...etat.conges, { debut, fin }]);
};

export const config = {
  path: "/api/admin/conges",
  method: ["GET", "POST", "PUT", "DELETE"],
};
