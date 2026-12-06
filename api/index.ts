// Point d'entrée serverless Vercel. Les requêtes /api, /uploads, /sitemap.xml et /robots.txt
// (voir vercel.json) sont confiées à l'application Express de server.ts ; l'amorçage de la
// base tourne une seule fois par instance chaude, via dbReady().
import type { IncomingMessage, ServerResponse } from 'http';
import { app, dbReady } from '../server.js';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await dbReady();
  } catch (err) {
    // Le détail reste dans les journaux : il ne doit pas être exposé aux visiteurs.
    console.error('Database bootstrap error:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Initialisation de la base de données impossible.' }));
    return;
  }
  app(req as never, res as never);
}
