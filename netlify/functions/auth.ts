import { creerAuth } from "../lib/auth";

export default (req: Request) => creerAuth().handler(req);

export const config = { path: "/api/auth/*", method: ["GET", "POST"] };
