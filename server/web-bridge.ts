/**
 * ════════════════════════════════════════════════════════════════════
 * PONT VERS CONCAM GESTION — SITE CONCAM 2 (agence)
 * Transmet les statistiques de visites et les commandes du site vers
 * le logiciel de gestion (unité Agence de Communication / Média).
 *
 * URL de l'API : constante figée (aucune URL fournie par l'utilisateur
 * → pas de risque SSRF). La clé d'ingestion vient de l'environnement :
 *   CONCAM_API_KEY
 * ════════════════════════════════════════════════════════════════════
 */
import type { Express, Request, Response, NextFunction } from 'express';

const CONCAM_API_URL = 'https://concam-gestion-mu.vercel.app';
const CONCAM_API_KEY = (process.env.CONCAM_API_KEY || '').trim();
const SITE_ID = 'concam2';

// Compteurs de visites du jour (flushés vers CONCAM Gestion toutes les 60 s)
let visitesDuJour = 0;
let pagesVuesDuJour = 0;
const heures: Record<number, number> = {};

function compteurVisite(req: Request): void {
  const p = req.path;
  if (p.startsWith('/api/') || p.startsWith('/web-') || /\.(js|css|png|jpg|jpeg|svg|ico|woff2?|ttf|map|json|txt)$/i.test(p)) return;
  visitesDuJour += 1;
  pagesVuesDuJour += 1;
  heures[new Date().getHours()] = (heures[new Date().getHours()] ?? 0) + 1;
}

async function flushVersConcam(): Promise<void> {
  if (!CONCAM_API_KEY || (visitesDuJour === 0 && pagesVuesDuJour === 0)) return;
  const date = new Date().toISOString().slice(0, 10);
  const heuresTriees = Object.entries(heures).sort((a, b) => b[1] - a[1]);
  const heurePointe = heuresTriees[0] ? `${String(Number(heuresTriees[0][0])).padStart(2, '0')}:00-${String(Number(heuresTriees[0][0]) + 1).padStart(2, '0')}:00` : undefined;
  try {
    const res = await fetch(`${CONCAM_API_URL}/api/ingest/stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': CONCAM_API_KEY },
      body: JSON.stringify({ site: SITE_ID, date, visites: visitesDuJour, visiteurs: visitesDuJour, pagesVues: pagesVuesDuJour, heurePointe, mode: 'delta' }),
    });
    if (res.ok) {
      visitesDuJour = 0;
      pagesVuesDuJour = 0;
    }
  } catch {
    // Réseau indisponible : les compteurs conservent leur valeur, nouvelle tentative au prochain cycle.
  }
}

export interface CommandeConcamPayload {
  service: string;
  clientNom: string;
  clientEmail?: string;
  clientTel?: string;
  montant?: number;
  details?: string;
}

/**
 * Transmet une commande du site à CONCAM Gestion (contrat receiveWebOrder :
 * site + service + clientNom obligatoires). Attendant avec garde-fou de 5 s :
 * sur un runtime serverless, un fetch non attendu peut être gelé après la
 * réponse — ici la transmission part toujours, sans jamais bloquer ni faire
 * échouer la commande du client (échec silencieux, la commande reste dans la
 * base du site et le tableau de bord).
 */
export async function transmettreCommandeConcam(payload: CommandeConcamPayload): Promise<void> {
  if (!CONCAM_API_KEY) return;
  try {
    const controleur = new AbortController();
    const minuteur = setTimeout(() => controleur.abort(), 5000);
    await fetch(`${CONCAM_API_URL}/api/ingest/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': CONCAM_API_KEY },
      body: JSON.stringify({ site: SITE_ID, ...payload }),
      signal: controleur.signal,
    }).finally(() => clearTimeout(minuteur));
  } catch {
    // Gestion injoignable : la commande reste enregistrée dans la base du site.
  }
}

/** « 3 000 000 GNF » → 3000000 ; texte non purement numérique → undefined. */
export function budgetEnNombre(texte?: string): number | undefined {
  if (!texte) return undefined;
  const net = texte.trim().replace(/\u00A0/g, ' ');
  if (!/^[\d\s.,]{1,20}(\s*(gnf|fg|frs?))?\.?$/i.test(net)) return undefined;
  const n = Number(net.replace(/[^\d]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 2_000_000_000) : undefined;
}

/** Branche le pont sur le serveur Express du site. */
export function brancherPontConcam(app: Express): void {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    compteurVisite(req);
    next();
  });

  // Flush périodique des statistiques
  setInterval(() => { void flushVersConcam(); }, 60_000).unref();

  // Route de commande du site → transmission directe à CONCAM Gestion
  app.post('/web-order', (req: Request, res: Response) => {
    const { service, clientNom, clientEmail, clientTel, montant, details } = req.body || {};
    if (!service || !clientNom) {
      res.status(400).json({ error: 'Service et nom du client obligatoires.' });
      return;
    }
    if (!CONCAM_API_KEY) {
      res.status(500).json({ error: 'Pont CONCAM non configuré (CONCAM_API_KEY manquant).' });
      return;
    }
    fetch(`${CONCAM_API_URL}/api/ingest/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': CONCAM_API_KEY },
      body: JSON.stringify({ site: SITE_ID, service, clientNom, clientEmail, clientTel, montant, details }),
    })
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) {
          res.status(502).json({ error: data.error || 'Transmission à CONCAM Gestion impossible.' });
          return;
        }
        res.json({ ok: true, message: 'Commande transmise à CONCAM SARL.' });
      })
      .catch(() => res.status(502).json({ error: 'CONCAM Gestion injoignable.' }));
  });

  // Route de diagnostic
  app.get('/web-bridge/status', (_req: Request, res: Response) => {
    res.json({
      pont: 'CONCAM Gestion',
      apiUrl: CONCAM_API_URL,
      cleConfiguree: !!CONCAM_API_KEY,
      visitesEnAttente: visitesDuJour,
      pagesVuesEnAttente: pagesVuesDuJour,
    });
  });
}
