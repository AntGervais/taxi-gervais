import { betterAuth } from "better-auth";

const DUREE_SESSION = 60 * 60 * 24 * 30; // 30 jours

function requis(nom: string) {
  const valeur = process.env[nom];
  if (!valeur) throw new Error(`${nom} n'est pas configuré.`);
  return valeur;
}

/**
 * Connexion Google sans base de données : la session est chiffrée dans un cookie.
 * Tout compte Google peut ouvrir une session, mais seules les adresses de
 * ADMIN_EMAILS ont accès aux congés (voir `verifierAcces`).
 */
export const creerAuth = () =>
  betterAuth({
    appName: "Taxi Anthony Gervais",
    // URL est fournie par Netlify : l'adresse principale du site
    baseURL: requis("URL"),
    basePath: "/api/auth",
    secret: requis("BETTER_AUTH_SECRET"),
    session: {
      expiresIn: DUREE_SESSION,
      cookieCache: {
        enabled: true,
        maxAge: DUREE_SESSION,
        strategy: "jwe",
        refreshCache: false,
      },
    },
    account: { storeStateStrategy: "cookie", storeAccountCookie: false },
    socialProviders: {
      google: {
        clientId: requis("GOOGLE_CLIENT_ID"),
        clientSecret: requis("GOOGLE_CLIENT_SECRET"),
        prompt: "select_account",
      },
    },
  });

/** Renvoie null si l'accès est autorisé, sinon la réponse d'erreur. */
export async function verifierAcces(req: Request): Promise<Response | null> {
  const admins = requis("ADMIN_EMAILS")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const session = await creerAuth().api.getSession({ headers: req.headers });

  if (!session) return json({ erreur: "Connexion requise." }, 401);
  const { email, emailVerified } = session.user;
  if (!emailVerified || !admins.includes(email.toLowerCase()))
    return json({ erreur: `Le compte ${email} n'a pas accès à cette page.` }, 403);
  return null;
}

export const json = (donnees: unknown, status = 200) =>
  Response.json(donnees, { status, headers: { "Cache-Control": "no-store" } });
