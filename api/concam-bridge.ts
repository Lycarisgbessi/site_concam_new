// ════════════════════════════════════════════════════════════════════
// PONT VERS CONCAM GESTION — SITE CONCAM 2 (serverless)
// Les pages statiques ne passent pas par Express (fallback SPA CDN) :
// cette fonction dédiée reçoit les balises du navigateur et transmet
// à CONCAM Gestion (unité Média). Fonctionne par lots en mode 'delta'
// (additionné au total du jour côté Gestion) — compatible serverless.
// Clé : variable d'environnement CONCAM_API_KEY.
// ════════════════════════════════════════════════════════════════════
import type { IncomingMessage, ServerResponse } from 'http';

const CONCAM_API_URL = 'https://concam-gestion-mu.vercel.app';
const CONCAM_API_KEY = (process.env.CONCAM_API_KEY || '').trim();
const SITE_ID = 'concam2';

// Compteurs accumulés tant que l'instance reste chaude (batching).
const g = globalThis as typeof globalThis & { __concamBatch?: { visites: number; visiteurs: number; pagesVues: number } };
g.__concamBatch ??= { visites: 0, visiteurs: 0, pagesVues: 0 };

async function flushStats(): Promise<boolean> {
  const lot = g.__concamBatch!;
  if (!CONCAM_API_KEY || lot.visites === 0) return false;
  const date = new Date().toISOString().slice(0, 10);
  try {
    const r = await fetch(`${CONCAM_API_URL}/api/ingest/stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': CONCAM_API_KEY },
      body: JSON.stringify({ site: SITE_ID, date, visites: lot.visites, visiteurs: lot.visiteurs, pagesVues: lot.pagesVues, mode: 'delta' }),
    });
    if (r.ok) {
      lot.visites = 0;
      lot.visiteurs = 0;
      lot.pagesVues = 0;
      return true;
    }
    return false;
  } catch {
    // Les compteurs conservent leur valeur : nouvelle tentative à la prochaine balise.
    return false;
  }
}

function lireCorps(req: IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c: Buffer) => { data += c.toString(); });
    req.on('end', () => {
      try { resolve(JSON.parse(data)); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

function repondre(res: ServerResponse, code: number, corps: unknown): void {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(corps));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    repondre(res, 200, { site: SITE_ID, visitesEnAttente: g.__concamBatch!.visites, cleConfiguree: !!CONCAM_API_KEY });
    return;
  }
  if (req.method !== 'POST') {
    repondre(res, 405, { error: 'Méthode non autorisée.' });
    return;
  }
  const corps = await lireCorps(req);

  if (corps.kind === 'visite') {
    g.__concamBatch!.visites += 1;
    g.__concamBatch!.visiteurs += 1;
    g.__concamBatch!.pagesVues += 1;
    await flushStats();
    repondre(res, 200, { ok: true });
    return;
  }

  if (corps.kind === 'commande') {
    const { service, clientNom, clientEmail, clientTel, montant, details } = corps;
    if (!service || !clientNom) {
      repondre(res, 400, { error: 'Service et nom du client obligatoires.' });
      return;
    }
    if (!CONCAM_API_KEY) {
      repondre(res, 500, { error: 'Pont CONCAM non configuré (CONCAM_API_KEY manquant).' });
      return;
    }
    try {
      const r = await fetch(`${CONCAM_API_URL}/api/ingest/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': CONCAM_API_KEY },
        body: JSON.stringify({ site: SITE_ID, service, clientNom, clientEmail, clientTel, montant, details }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { repondre(res, 502, { error: data.error || 'Transmission impossible.' }); return; }
      repondre(res, 200, { ok: true, message: 'Commande transmise à CONCAM SARL.' });
    } catch {
      repondre(res, 502, { error: 'Transmission impossible.' });
    }
    return;
  }

  repondre(res, 400, { error: 'kind invalide (visite | commande).' });
}
