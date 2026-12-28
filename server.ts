import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { ah } from './server/asyncHandler.js';
import { db, initSchema } from './server/db.js';
import { runSeed } from './server/seed.js';
import { createApiRouter } from './server/routes.js';
import { isUploadName, readUpload, type StoredUpload } from './server/storage.js';

dotenv.config({ quiet: true });

// Amorçage de la base (schéma + données de démonstration), exécuté une seule fois par instance.
// Partagé par le serveur autonome et par la fonction serverless de Vercel (api/index.ts).
let dbReadyPromise: Promise<void> | null = null;

export function dbReady(): Promise<void> {
  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      await initSchema();
      await runSeed();
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }
  return dbReadyPromise;
}

// Envoie un fichier stocké en base, en honorant une éventuelle plage d'octets demandée
// (lecture d'une vidéo), comme le faisait express.static sur le disque.
function sendStoredFile(req: express.Request, res: express.Response, name: string, file: StoredUpload): void {
  const size = file.data.length;
  res.setHeader('Content-Type', file.mime);
  res.setHeader('Accept-Ranges', 'bytes');
  // Le nom d'un fichier téléversé n'est jamais réutilisé : il peut être mis en cache définitivement.
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  if (name.endsWith('.svg')) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  }

  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (!range) {
    res.setHeader('Content-Length', String(size));
    res.end(file.data);
    return;
  }

  const [, from, to] = range;
  // « bytes=-n » désigne les n derniers octets du fichier.
  const start = from === '' ? Math.max(0, size - Number(to)) : Number(from);
  const end = to === '' || from === '' ? size - 1 : Math.min(Number(to), size - 1);
  if (start > end) {
    res.setHeader('Content-Range', `bytes */${size}`);
    res.status(416).end();
    return;
  }

  res.status(206);
  res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  res.setHeader('Content-Length', String(end - start + 1));
  res.end(file.data.subarray(start, end + 1));
}

const app = express();

app.set('trust proxy', 1);

// HTTP Security Headers (§7.6)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Pont CONCAM Gestion : stats de visites + commandes du site (voir server/web-bridge.ts)
import { brancherPontConcam } from './server/web-bridge.js';
brancherPontConcam(app);

// Serve user uploaded media safely (stockés dans PostgreSQL : voir server/storage.ts)
app.get(
  '/uploads/:name',
  ah(async (req, res) => {
    const name = req.params.name;
    const file = isUploadName(name) ? await readUpload(name) : undefined;
    if (!file) {
      res.status(404).send('Fichier introuvable.');
      return;
    }
    sendStoredFile(req, res, name, file);
  }),
);

// SEO endpoints (§7.8)
app.get(
  '/robots.txt',
  ah(async (req, res) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /404\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
    );
  }),
);

app.get(
  '/sitemap.xml',
  ah(async (req, res) => {
    const baseUrl = (process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const families = (await db.all(
      'SELECT slug, updated_at FROM famille_service WHERE deleted_at IS NULL AND publie = 1',
    )) as Array<{ slug: string; updated_at: string }>;
    const subs = (await db.all(
      `SELECT s.slug, f.slug as fslug, s.updated_at
       FROM sous_service s
       JOIN famille_service f ON f.id = s.famille_id
       WHERE s.deleted_at IS NULL AND s.publie = 1 AND f.deleted_at IS NULL AND f.publie = 1`,
    )) as Array<{ slug: string; fslug: string; updated_at: string }>;

    const staticUrls = ['/', '/a-propos', '/services', '/galerie', '/contact', '/mentions-legales'];
    const entries = [
      ...staticUrls.map((u) => `<url><loc>${baseUrl}${u}</loc></url>`),
      ...families.map((f) => `<url><loc>${baseUrl}/services/${f.slug}</loc><lastmod>${f.updated_at}</lastmod></url>`),
      ...subs.map(
        (s) =>
          `<url><loc>${baseUrl}/services/${s.fslug}/${s.slug}</loc><lastmod>${s.updated_at}</lastmod></url>`,
      ),
    ];

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`,
      );
  }),
);

// API Router
app.use('/api', createApiRouter());

// Error handler for API / Multer
app.use(
  (
    err: Error & { code?: string },
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (res.headersSent) return next(err);
    if (err?.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Le fichier dépasse la taille maximale autorisée.' });
      return;
    }
    console.error('[api] erreur non gérée :', err);
    res.status(500).json({ error: 'Une erreur serveur est survenue.' });
  },
);

// ==================== SERVEUR AUTONOME ====================
// Sur Vercel, ce module est importé par api/index.ts : aucun port n'est écouté et la fonction
// serverless reçoit `app`. Le front-end y est servi par le CDN Vercel (rewrites de vercel.json).

async function startServer(): Promise<void> {
  // La base peut ne pas être joignable aussitôt (démarrage simultané, incident réseau) :
  // on réessaie quelques secondes avant d'abandonner.
  for (let attempt = 1; ; attempt++) {
    try {
      await dbReady();
      break;
    } catch (err) {
      const delaySec = attempt * 2;
      if (attempt >= 5) throw err;
      console.error(`Base de données injoignable (tentative ${attempt}/5), nouvel essai dans ${delaySec} s.`);
      await new Promise((resolve) => setTimeout(resolve, delaySec * 1000));
    }
  }

  // Vite dev middleware or static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build introuvable.');
      }
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Agence CONCAM full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

// `npm run dev` / `npm start` : ce module est le point d'entrée. Sous Windows, la casse du
// chemin peut varier entre la ligne de commande et l'URL du module.
function isEntryPoint(): boolean {
  if (!process.argv[1]) return false;
  const entry = path.resolve(process.argv[1]);
  const self = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? entry.toLowerCase() === self.toLowerCase() : entry === self;
}

if (isEntryPoint()) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export { app };
