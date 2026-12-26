import { lireConges } from "../lib/stockage";

// Lecture publique, gardée 1 minute par le CDN pour limiter les appels.
export default async () =>
  Response.json(await lireConges(), {
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": "public, max-age=60",
    },
  });

export const config = { path: "/api/conges", method: "GET" };
