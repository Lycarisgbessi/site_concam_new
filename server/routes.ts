import crypto from 'node:crypto';
import express, { type Router } from 'express';
import multer from 'multer';
import { db, nowIso } from './db.js';
import {
  adminBootstrapSchema,
  albumInputSchema,
  boutiqueConfigSchema,
  chatbotConfigSchema,
  commandeSchema,
  commandeServiceSchema,
  commandeServiceStatutSchema,
  commandeStatutSchema,
  contactFormSchema,
  contactSettingsSchema,
  familleInputSchema,
  itemGalerieInputSchema,
  loginSchema,
  mediaUpdateSchema,
  messageReplySchema,
  messageUpdateSchema,
  pageUpdateSchema,
  passwordForgotSchema,
  passwordResetSchema,
  produitInputSchema,
  sousServiceInputSchema,
  userCreateSchema,
  userUpdateSchema,
  vitrineExperienceSchema,
} from '../src/shared/schemas.js';
import { DEFAULT_BOUTIQUE_CONFIG, DEFAULT_CHATBOT_CONFIG, DEFAULT_VITRINE_EXPERIENCE } from './seedData.js';
import type { BoutiqueConfig, ChatbotConfig, Produit, VitrineExperienceConfig } from '../src/types.js';
import {
  canDeleteFamily,
  canDeleteMedia,
  checkRateLimit,
  formatCsvMessages,
  slugify,
  prixUnitaireAchat,
  validateUploadFile,
  type ContactMessageExportRow,
} from '../src/shared/utils.js';
import {
  clearSessionCookie,
  commandeRateBucket,
  commandeServiceRateBucket,
  contactRateBucket,
  visiteRateBucket,
  dispatchTransactionalEmail,
  hashPasswordArgon2id,
  logAudit,
  loginRateBucket,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPasswordArgon2id,
  type AuthenticatedRequest,
} from './security.js';
import { ah } from './asyncHandler.js';
import { budgetEnNombre, transmettreCommandeConcam } from './web-bridge.js';
import { deleteUpload, isUploadName, makeUploadName, saveUpload } from './storage.js';

// Les fichiers arrivent en mémoire puis sont enregistrés dans PostgreSQL (voir storage.ts) :
// l'hébergement serverless n'offre aucun disque persistant.
const uploadContact = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

// Les réponses publiques sont identiques pour tous les visiteurs : le CDN peut les servir
// de son bord (60 s) et les garder fraîches pendant les pics sans réveiller la fonction.
const PUBLIC_GET_CACHE = 'public, s-maxage=60, stale-while-revalidate=300';

interface MediaMapEntry {
  id: string;
  type: string;
  url: string;
  nom_fichier: string;
  texte_alternatif: string;
  largeur: number | null;
  hauteur: number | null;
  poids: number;
}

type MediaMap = Map<string, MediaMapEntry>;

// Presque chaque endpoint publique lit ce mapping : le garder 15 s en mémoire évite de relire
// la table media à chaque requête. Une modification admin apparaît au plus tard dans 15 s.
const MEDIA_MAP_TTL_MS = 15_000;
let mediaMapCache: { at: number; map: MediaMap } | null = null;

async function getMediaMap(): Promise<MediaMap> {
  if (mediaMapCache && Date.now() - mediaMapCache.at < MEDIA_MAP_TTL_MS) {
    return mediaMapCache.map;
  }
  const rows = (await db.all('SELECT id, type, url, nom_fichier, texte_alternatif, largeur, hauteur, poids FROM media')) as Array<MediaMapEntry>;
  const map = new Map(rows.map((m) => [m.id, m]));
  mediaMapCache = { at: Date.now(), map };
  return map;
}

export function createApiRouter(): Router {
  const router = express.Router();

  // ==========================================
  // PUBLIC API ENDPOINTS (Table 11)
  // ==========================================

  router.get('/services', ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const families = (await db.all(`SELECT id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie
                                   FROM famille_service
                                   WHERE deleted_at IS NULL AND publie = 1
                                   ORDER BY position ASC, nom ASC`)) as Array<Record<string, unknown>>;

    const subs = (await db.all(`SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
                               FROM sous_service
                               WHERE deleted_at IS NULL AND publie = 1
                               ORDER BY position ASC, nom ASC`)) as Array<Record<string, unknown>>;

    const subsByFam = new Map<string, Array<Record<string, unknown>>>();
    for (const s of subs) {
      const famId = String(s.famille_id);
      const arr = subsByFam.get(famId) ?? [];
      const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
      arr.push({
        id: s.id,
        famille_id: famId,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options: JSON.parse(String(s.options_json || '[]')),
        usages: JSON.parse(String(s.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes_ids: JSON.parse(String(s.associes_json || '[]')),
        position: s.position,
      });
      subsByFam.set(famId, arr);
    }

    const enriched = families.map((f) => {
      const fid = String(f.id);
      const items = subsByFam.get(fid) ?? [];
      return {
        id: fid,
        slug: f.slug,
        nom: f.nom,
        pole: f.pole,
        position: f.position,
        resume: f.resume,
        description_longue: f.description_longue,
        media_couverture: f.media_couverture_id ? mediaMap.get(String(f.media_couverture_id)) ?? null : null,
        sous_services_count: items.length,
        exemples: items.slice(0, 3).map((x) => ({ id: x.id, slug: x.slug, nom: x.nom })),
        sous_services: items,
      };
    });

    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({ families: enriched });
  }));

  router.get('/services/:slug', ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const fam = (await db.one(`SELECT id, slug, nom, pole, position, resume, description_longue, media_couverture_id
                              FROM famille_service
                              WHERE slug = $1 AND deleted_at IS NULL AND publie = 1`, [req.params.slug])) as Record<string, unknown> | undefined;

    if (!fam) {
      res.status(404).json({ error: 'Famille de services introuvable.' });
      return;
    }

    const subs = (await db.all(`SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
                               FROM sous_service
                               WHERE famille_id = $1 AND deleted_at IS NULL AND publie = 1
                               ORDER BY position ASC, nom ASC`, [String(fam.id)])) as Array<Record<string, unknown>>;

    const subMap = new Map(subs.map((s) => [String(s.id), s]));

    const formattedSubs = subs.map((s) => {
      const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
      const associesIds = JSON.parse(String(s.associes_json || '[]')) as string[];
      return {
        id: s.id,
        famille_id: s.famille_id,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options: JSON.parse(String(s.options_json || '[]')),
        usages: JSON.parse(String(s.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes: associesIds
          .map((aid) => subMap.get(aid))
          .filter((x): x is Record<string, unknown> => Boolean(x))
          .map((x) => ({ id: x.id, slug: x.slug, nom: x.nom })),
        position: s.position,
      };
    });

    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      family: {
        id: fam.id,
        slug: fam.slug,
        nom: fam.nom,
        pole: fam.pole,
        position: fam.position,
        resume: fam.resume,
        description_longue: fam.description_longue,
        media_couverture: fam.media_couverture_id ? mediaMap.get(String(fam.media_couverture_id)) ?? null : null,
      },
      sous_services: formattedSubs,
    });
  }));

  router.get('/services/:familleSlug/:sousServiceSlug', ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const fam = (await db.one(`SELECT id, slug, nom, pole, resume, media_couverture_id
                              FROM famille_service
                              WHERE slug = $1 AND deleted_at IS NULL AND publie = 1`, [req.params.familleSlug])) as Record<string, unknown> | undefined;

    if (!fam) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const sub = (await db.one(`SELECT id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position
                              FROM sous_service
                              WHERE famille_id = $1 AND slug = $2 AND deleted_at IS NULL AND publie = 1`, [String(fam.id), req.params.sousServiceSlug])) as Record<string, unknown> | undefined;

    if (!sub) {
      res.status(404).json({ error: 'Fiche de sous-service introuvable.' });
      return;
    }

    const peerRows = (await db.all(`SELECT id, slug, nom, images_json
                                   FROM sous_service
                                   WHERE famille_id = $1 AND id != $2 AND deleted_at IS NULL AND publie = 1
                                   ORDER BY position ASC`, [String(fam.id), String(sub.id)])) as Array<Record<string, unknown>>;

    const peerById = new Map(peerRows.map((p) => [String(p.id), p]));
    const assocIds = JSON.parse(String(sub.associes_json || '[]')) as string[];
    const assocList = assocIds
      .map((aid) => peerById.get(aid))
      .filter((x): x is Record<string, unknown> => Boolean(x));
    const fallbackAssoc = assocList.length > 0 ? assocList : peerRows.slice(0, 3);

    const imageIds = JSON.parse(String(sub.images_json || '[]')) as string[];

    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      family: {
        id: fam.id,
        slug: fam.slug,
        nom: fam.nom,
        pole: fam.pole,
        resume: fam.resume,
      },
      sous_service: {
        id: sub.id,
        slug: sub.slug,
        nom: sub.nom,
        description: sub.description,
        options: JSON.parse(String(sub.options_json || '[]')),
        usages: JSON.parse(String(sub.usages_json || '[]')),
        images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
        associes: fallbackAssoc.map((p) => {
          const pImgs = JSON.parse(String(p.images_json || '[]')) as string[];
          return {
            id: p.id,
            slug: p.slug,
            nom: p.nom,
            famille_slug: fam.slug,
            image: pImgs[0] ? mediaMap.get(pImgs[0]) ?? null : null,
          };
        }),
      },
    });
  }));

  router.get('/galerie', ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const familleFilter = typeof req.query.famille === 'string' ? req.query.famille : '';
    const typeFilter = typeof req.query.type === 'string' ? req.query.type : '';

    const families = (await db.all(`SELECT id, slug, nom FROM famille_service WHERE deleted_at IS NULL AND publie = 1 ORDER BY position ASC`)) as Array<{ id: string; slug: string; nom: string }>;
    const familyById = new Map(families.map((f) => [f.id, f]));

    const albums = (await db.all(`SELECT id, slug, nom, famille_id, position FROM album_galerie WHERE deleted_at IS NULL AND publie = 1 ORDER BY position ASC`)) as Array<{ id: string; slug: string; nom: string; famille_id: string | null; position: number }>;
    const albumById = new Map(albums.map((a) => [a.id, a]));

    const rawItems = (await db.all(`SELECT id, album_id, famille_id, media_id, titre, legende, position, created_at
                                   FROM item_galerie
                                   WHERE deleted_at IS NULL AND publie = 1
                                   ORDER BY position ASC, created_at DESC`)) as Array<{
      id: string;
      album_id: string | null;
      famille_id: string | null;
      media_id: string;
      titre: string;
      legende: string;
      position: number;
      created_at: string;
    }>;

    const allItems = rawItems
      .map((item) => {
        const media = mediaMap.get(item.media_id);
        if (!media) return null;
        const fam = item.famille_id ? familyById.get(item.famille_id) ?? null : null;
        const alb = item.album_id ? albumById.get(item.album_id) ?? null : null;
        return {
          id: item.id,
          titre: item.titre,
          legende: item.legende,
          position: item.position,
          famille: fam,
          album: alb ? { id: alb.id, slug: alb.slug, nom: alb.nom } : null,
          media,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const filtered = allItems.filter((item) => {
      if (familleFilter && familleFilter !== 'toutes' && item.famille?.slug !== familleFilter) {
        return false;
      }
      if (typeFilter && (typeFilter === 'image' || typeFilter === 'video') && item.media.type !== typeFilter) {
        return false;
      }
      return true;
    });

    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      total: allItems.length,
      filtered_count: filtered.length,
      families,
      albums,
      items: filtered,
    });
  }));

  router.get('/pages/:slug', ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const row = (await db.one(`SELECT id, slug, titre, hero_titre, hero_sous_titre, contenu_json, media_id, updated_at
                              FROM page
                              WHERE slug = $1 AND publie = 1`, [req.params.slug])) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }

    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      page: {
        id: row.id,
        slug: row.slug,
        titre: row.titre,
        hero_titre: row.hero_titre,
        hero_sous_titre: row.hero_sous_titre,
        contenu: JSON.parse(String(row.contenu_json || '{}')),
        media: row.media_id ? mediaMap.get(String(row.media_id)) ?? null : null,
        updated_at: row.updated_at,
        mediaMap: Object.fromEntries(mediaMap.entries()),
      },
    });
  }));

  router.get('/parametres', ah(async (_req, res) => {
    const row = (await db.one('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = $1', ['contact_info'])) as
      | { valeur_json: string; updated_at: string }
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'Paramètres introuvables.' });
      return;
    }
    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      contact: JSON.parse(row.valeur_json),
      updated_at: row.updated_at,
    });
  }));

  router.get('/vitrine', ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const row = (await db.one('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = $1', ['vitrine_experience'])) as { valeur_json: string; updated_at: string } | undefined;
    const config: VitrineExperienceConfig = row
      ? (JSON.parse(row.valeur_json) as VitrineExperienceConfig)
      : DEFAULT_VITRINE_EXPERIENCE;
    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      config,
      mediaMap: Object.fromEntries(mediaMap.entries()),
      updated_at: row?.updated_at ?? null,
    });
  }));

  router.get('/chatbot', ah(async (_req, res) => {
    const row = (await db.one('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = $1', ['chatbot_config'])) as { valeur_json: string; updated_at: string } | undefined;
    const config: ChatbotConfig = row
      ? (JSON.parse(row.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({
      config,
      updated_at: row?.updated_at ?? null,
    });
  }));

  router.post(
    '/contact',
    uploadContact.single('piece_jointe'),
    ah(async (req, res) => {
      const ip = getClientIp(req);
      const rl = checkRateLimit(contactRateBucket, ip, 6, 10 * 60 * 1000);
      if (!rl.allowed) {
        res.status(429).json({
          error: `Trop de demandes envoyées. Merci de patienter ${rl.retryAfterSec} secondes avant de réessayer.`,
        });
        return;
      }

      if (req.file) {
        const check = validateUploadFile(req.file.mimetype, req.file.size, 'contact');
        if (!check.valid) {
          res.status(400).json({ error: check.error });
          return;
        }
      }

      const parsed = contactFormSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Veuillez vérifier les champs du formulaire.',
          details: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      const data = parsed.data;
      const msgId = crypto.randomUUID();
      const now = nowIso();
      let pieceUrl: string | null = null;
      let pieceNom: string | null = null;
      if (req.file) {
        const name = makeUploadName(req.file.originalname);
        await saveUpload(name, req.file.mimetype, req.file.buffer);
        pieceUrl = `/uploads/${name}`;
        pieceNom = req.file.originalname;
      }

      // Dispatch notification email (non-blocking truth: DB is source of truth per §6.4)
      const contactSettingsRow = (await db.one('SELECT valeur_json FROM parametre_site WHERE cle = $1', ['contact_info'])) as { valeur_json: string } | undefined;
      const agencyEmails = contactSettingsRow
        ? ((JSON.parse(contactSettingsRow.valeur_json).courriels as string[]) ?? ['agenceconcam@gmail.com'])
        : ['agenceconcam@gmail.com'];

      const agencyNotif = await dispatchTransactionalEmail({
        to: agencyEmails,
        subject: `[CONCAM Site] Nouvelle demande — ${data.familleService} (${data.nom})`,
        text: `Expéditeur : ${data.nom} (${data.organisation || 'Particulier'})\nCourriel : ${data.courriel}\nTéléphone : ${data.telephone}\nService : ${data.familleService}\nSujet : ${data.sujet}\n\n${data.corps}\n\nConsulter dans /admin (Messagerie) : /admin`,
      });

      await dispatchTransactionalEmail({
        to: [data.courriel],
        subject: 'Agence CONCAM — Accusé de réception de votre demande',
        text: `Bonjour ${data.nom},\n\nNous avons bien reçu votre message concernant "${data.sujet}" (${data.familleService}).\nNotre équipe à Kaloum, Conakry vous répondra dans les meilleurs délais.\n\nCordialement,\nAgence CONCAM SARL — Pour une communication bien orchestrée`,
      });

      (await db.run(`INSERT INTO message_contact (id, nom, organisation, courriel, telephone, famille_service, sujet, corps, piece_jointe_url, piece_jointe_nom, statut, notes_internes, email_notif_statut, created_at, updated_at)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'nouveau', '', $11, $12, $13)`, [msgId,
        data.nom,
        data.organisation || '',
        data.courriel,
        data.telephone,
        data.familleService,
        data.sujet,
        data.corps,
        pieceUrl,
        pieceNom,
        agencyNotif.status,
        now,
        now,]));

      res.status(201).json({
        success: true,
        id: msgId,
        message: 'Votre demande a bien été transmise à l’Agence CONCAM. Un accusé de réception a été enregistré.',
      });
    }),
  );

  // ==========================================
  // BOUTIQUE : produits en vente / location + commandes (public)
  // ==========================================
  function normaliserTarifs(brut: unknown): Array<{ min: number; max: number | null; prix: number }> {
  let valeur = brut;
  // Certaines écritures historiques ont double-encodé la grille (chaîne JSON dans un JSONB).
  if (typeof valeur === 'string') {
    try {
      valeur = JSON.parse(valeur);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(valeur)) return [];
  return (valeur as Array<Record<string, unknown>>)
    .map((t) => ({
      min: Number(t.min),
      max: t.max === null || t.max === undefined ? null : Number(t.max),
      prix: Number(t.prix),
    }))
    .filter((t) => Number.isFinite(t.min) && Number.isFinite(t.prix) && t.prix >= 0);
}

function enrichirProduit(r: Record<string, unknown>, mediaMap: MediaMap): Produit {
    const media = r.media_id ? mediaMap.get(String(r.media_id)) ?? null : null;
    const mediaAsset = media ? { ...media, type: media.type === 'video' ? ('video' as const) : ('image' as const) } : null;
    return {
      id: String(r.id),
      slug: String(r.slug),
      nom: String(r.nom),
      description: String(r.description ?? ''),
      famille_slug: String(r.famille_slug ?? ''),
      media: mediaAsset,
      prix_achat_gnf: r.prix_achat_gnf === null || r.prix_achat_gnf === undefined ? null : Number(r.prix_achat_gnf),
      prix_location_jour_gnf:
        r.prix_location_jour_gnf === null || r.prix_location_jour_gnf === undefined
          ? null
          : Number(r.prix_location_jour_gnf),
      vente_active: Number(r.vente_active) === 1,
      location_active: Number(r.location_active) === 1,
      vierge: Number(r.vierge ?? 0) === 1,
      disponible: Number(r.disponible ?? 1) === 1,
      tarifs: normaliserTarifs(r.tarifs_json),
      position: Number(r.position),
      publie: Number(r.publie) === 1,
    };
  }

  async function loadBoutiqueConfig(): Promise<BoutiqueConfig> {
    const row = await db.one<{ valeur_json: unknown }>('SELECT valeur_json FROM parametre_site WHERE cle = $1', [
      'boutique_config',
    ]);
    if (row?.valeur_json) {
      const parsed = boutiqueConfigSchema.safeParse(row.valeur_json);
      if (parsed.success) return parsed.data;
    }
    return DEFAULT_BOUTIQUE_CONFIG as BoutiqueConfig;
  }

  router.get('/produits', ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const rows = (await db.all(
      `SELECT id, slug, nom, description, famille_slug, media_id, prix_achat_gnf, prix_location_jour_gnf,
              tarifs_json, vente_active, location_active, vierge, disponible, position, publie
       FROM produit
       WHERE deleted_at IS NULL AND publie = 1
       ORDER BY position ASC, nom ASC`,
    )) as Array<Record<string, unknown>>;
    const config = await loadBoutiqueConfig();
    res.setHeader('Cache-Control', PUBLIC_GET_CACHE);
    res.json({ produits: rows.map((r) => enrichirProduit(r, mediaMap)), config });
  }));

  router.post('/commandes', ah(async (req, res) => {
    const ip = getClientIp(req);
    const rl = checkRateLimit(commandeRateBucket, ip, 8, 10 * 60 * 1000);
    if (!rl.allowed) {
      res.status(429).json({ error: 'Trop de demandes. Merci de réessayer dans quelques minutes.' });
      return;
    }
    const parsed = commandeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Formulaire de commande invalide.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const d = parsed.data;
    const produitRow = await db.one<{
      id: string;
      nom: string;
      prix_achat_gnf: string | number | null;
      prix_location_jour_gnf: string | number | null;
      tarifs_json: unknown;
      disponible: number;
    }>(
      'SELECT id, nom, prix_achat_gnf, prix_location_jour_gnf, tarifs_json, disponible FROM produit WHERE id = $1 AND deleted_at IS NULL AND publie = 1',
      [d.produit_id],
    );
    if (!produitRow) {
      res.status(404).json({ error: 'Produit introuvable ou momentanément indisponible.' });
      return;
    }
    if (Number(produitRow.disponible ?? 1) !== 1) {
      res.status(400).json({ error: 'Ce produit est momentanément en rupture de stock. Merci de revenir plus tard.' });
      return;
    }
    const quantiteRecherchee = d.type === 'achat' ? d.quantite! : 1;
    const prixUnitaireBrut =
      d.type === 'achat'
        ? prixUnitaireAchat(
            {
              prix_achat_gnf: produitRow.prix_achat_gnf === null ? null : Number(produitRow.prix_achat_gnf),
              tarifs: normaliserTarifs(produitRow.tarifs_json),
            },
            quantiteRecherchee,
          )
        : produitRow.prix_location_jour_gnf;
    if (prixUnitaireBrut === null || prixUnitaireBrut === undefined) {
      res.status(400).json({
        error: d.type === 'achat' ? 'Ce produit n’est pas proposé à la vente.' : 'Ce produit n’est pas proposé à la location.',
      });
      return;
    }
    const config = await loadBoutiqueConfig();
    const zone = config.zones_livraison.find((z) => z.nom === d.zone_livraison);
    if (!zone) {
      res.status(400).json({ error: 'Zone de livraison inconnue. Veuillez recharger la page et réessayer.' });
      return;
    }
    const prixUnitaire = Number(prixUnitaireBrut);
    const quantite = d.type === 'achat' ? d.quantite! : d.jours!;
    const sousTotal = prixUnitaire * quantite;
    const total = sousTotal + zone.tarif_gnf;
    const reference =
      'CMD-' +
      new Date().toISOString().slice(0, 10).replace(/-/g, '') +
      '-' +
      crypto.randomBytes(3).toString('hex').toUpperCase();
    const commandeId = crypto.randomUUID();
    await db.run(
      `INSERT INTO commande (id, reference, type, produit_id, produit_nom, quantite, jours, prix_unitaire_gnf,
        sous_total_gnf, zone_livraison, frais_livraison_gnf, adresse_livraison, nom_client, telephone,
        courriel, organisation, note, statut, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'nouvelle', $18, $18)`,
      [
        commandeId,
        reference,
        d.type,
        produitRow.id,
        produitRow.nom,
        d.type === 'achat' ? d.quantite! : 1,
        d.type === 'location' ? d.jours! : null,
        prixUnitaire,
        sousTotal,
        zone.nom,
        zone.tarif_gnf,
        d.adresse_livraison,
        d.nom_client,
        d.telephone,
        d.courriel,
        d.organisation,
        d.note,
        nowIso(),
      ],
    );
    // Transmission à CONCAM Gestion (unité Média-Presse) — toujours tentée,
    // jamais bloquante : l'échec ne fait pas échouer la commande du client.
    await transmettreCommandeConcam({
      service: `${produitRow.nom} (${d.type === 'achat' ? `achat ×${d.quantite}` : `location · ${d.jours} j`})`,
      clientNom: d.nom_client,
      clientEmail: d.courriel || undefined,
      clientTel: d.telephone,
      montant: total,
      details: `Référence ${reference} · Sous-total ${sousTotal.toLocaleString('fr-FR')} GNF · Livraison ${zone.nom} (${zone.tarif_gnf.toLocaleString('fr-FR')} GNF)` +
        (d.organisation ? ` · Organisation : ${d.organisation}` : '') +
        (d.adresse_livraison ? ` · Adresse : ${d.adresse_livraison}` : '') +
        (d.note ? ` · Note : ${d.note}` : ''),
    });
    res.status(201).json({
      success: true,
      reference,
      total,
      sous_total: sousTotal,
      frais_livraison: zone.tarif_gnf,
      message: 'Votre commande a bien été enregistrée. Nos conseillers vous contactent pour la confirmer.',
    });
  }));

  // ==========================================
  // STATISTIQUES DE VISITE : trace anonyme et légère de chaque page vue
  // ==========================================
  router.post('/statistiques', ah(async (req, res) => {
    const ip = getClientIp(req);
    const rl = checkRateLimit(visiteRateBucket, ip, 120, 10 * 60 * 1000);
    if (!rl.allowed) {
      res.status(204).end();
      return;
    }
    const corps = req.body as { chemin?: unknown; referrer?: unknown; sessionId?: unknown; appareil?: unknown };
    const chemin = typeof corps.chemin === 'string' ? corps.chemin : '';
    if (!chemin.startsWith('/') || chemin.startsWith('/admin') || chemin.length > 200) {
      res.status(204).end();
      return;
    }
    const referrer = typeof corps.referrer === 'string' ? corps.referrer.slice(0, 300) : '';
    const sessionId = typeof corps.sessionId === 'string' ? corps.sessionId.slice(0, 64) : '';
    const appareilBrut = typeof corps.appareil === 'string' ? corps.appareil : 'ordinateur';
    const appareil = ['mobile', 'tablette', 'ordinateur'].includes(appareilBrut) ? appareilBrut : 'ordinateur';
    try {
      await db.run(
        `INSERT INTO statistique_visite (id, chemin, referrer, session_id, appareil, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [crypto.randomUUID(), chemin, referrer, sessionId, appareil, nowIso()],
      );
    } catch {
      // la traçabilité ne doit jamais casser la navigation du visiteur
    }
    res.status(204).end();
  }));

  // ==========================================
  // COMMANDE DE SERVICE PRÉCIS : le visiteur choisit la famille, le service
  // exact et ses options, puis transmet sa demande — traquée comme une commande.
  // ==========================================
  router.post('/commandes-services', ah(async (req, res) => {
    const ip = getClientIp(req);
    const rl = checkRateLimit(commandeServiceRateBucket, ip, 8, 10 * 60 * 1000);
    if (!rl.allowed) {
      res.status(429).json({ error: 'Trop de demandes. Merci de réessayer dans quelques minutes.' });
      return;
    }
    const parsed = commandeServiceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Formulaire de commande invalide.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const d = parsed.data;
    const serviceRow = await db.one<{ service_nom: string; famille_nom: string; famille_slug: string }>(
      `SELECT s.nom AS service_nom, f.nom AS famille_nom, f.slug AS famille_slug
       FROM sous_service s
       JOIN famille_service f ON f.id = s.famille_id
       WHERE s.slug = $1 AND f.slug = $2 AND s.deleted_at IS NULL AND s.publie = 1`,
      [d.serviceSlug, d.familleSlug],
    );
    if (!serviceRow) {
      res.status(404).json({ error: 'Service introuvable ou momentanément indisponible.' });
      return;
    }
    const reference =
      'SRV-' +
      new Date().toISOString().slice(0, 10).replace(/-/g, '') +
      '-' +
      crypto.randomBytes(3).toString('hex').toUpperCase();
    await db.run(
      `INSERT INTO commande_service (id, reference, famille_slug, famille_nom, service_slug, service_nom,
          quantite, options_json, details, delai_souhaite, budget_indicatif, nom_client, telephone,
          courriel, organisation, statut, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'nouvelle', $16, $16)`,
      [
        crypto.randomUUID(),
        reference,
        serviceRow.famille_slug,
        serviceRow.famille_nom,
        d.serviceSlug,
        serviceRow.service_nom,
        d.quantite ?? null,
        d.options && d.options.length > 0 ? JSON.stringify(d.options) : null,
        d.details,
        d.delaiSouhaite ?? '',
        d.budgetIndicatif ?? '',
        d.nomClient,
        d.telephone,
        d.courriel,
        d.organisation ?? '',
        nowIso(),
      ],
    );
    // Transmission à CONCAM Gestion (unité Média-Presse) — même contrat que
    // les commandes boutique, jamais bloquante pour le visiteur.
    const detailsService = [
      `Référence ${reference}`,
      d.quantite ? `Quantité : ${d.quantite}` : '',
      d.options && d.options.length > 0
        ? `Options : ${d.options.map((o) => `${o.label} = ${o.valeur}`).join(', ')}`
        : '',
      d.delaiSouhaite ? `Délai souhaité : ${d.delaiSouhaite}` : '',
      d.budgetIndicatif ? `Budget indicatif : ${d.budgetIndicatif}` : '',
      d.organisation ? `Organisation : ${d.organisation}` : '',
      `Besoin : ${d.details}`,
    ]
      .filter(Boolean)
      .join(' · ');
    await transmettreCommandeConcam({
      service: `${serviceRow.famille_nom} › ${serviceRow.service_nom}`,
      clientNom: d.nomClient,
      clientEmail: d.courriel || undefined,
      clientTel: d.telephone,
      montant: budgetEnNombre(d.budgetIndicatif),
      details: detailsService,
    });
    res.status(201).json({
      success: true,
      reference,
      message: 'Votre demande de service a bien été transmise à l’Agence CONCAM.',
    });
  }));

  // ==========================================
  // ADMIN AUTH & SECURITY (Module 1)
  // ==========================================

  router.get('/admin/auth/status', ah(async (req: AuthenticatedRequest, res) => {
    const userCount = ((await db.one('SELECT COUNT(*) as c FROM users')) as { c: number }).c;
    const requiresPasscode = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());

    // Check if caller already holds a valid session
    let authenticated = false;
    let user: { id: string; email: string; nom: string; role: string } | null = null;

    const authHeader = req.headers.authorization;
    const cookies = req.headers.cookie ?? '';
    const match = cookies.match(/concam_admin_session=([^;]+)/);
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : match
        ? decodeURIComponent(match[1])
        : undefined;

    if (token) {
      const { verifySessionToken } = await import('./security.js');
      const payload = await verifySessionToken(token);
      if (payload) {
        const dbUser = (await db.one('SELECT id, email, nom, role, actif FROM users WHERE id = $1', [payload.sub])) as
          | { id: string; email: string; nom: string; role: string; actif: number }
          | undefined;
        if (dbUser && dbUser.actif === 1) {
          authenticated = true;
          user = { id: dbUser.id, email: dbUser.email, nom: dbUser.nom, role: dbUser.role };
        }
      }
    }

    res.json({
      needsSetup: userCount === 0,
      requiresPasscode,
      authenticated,
      user,
    });
  }));

  router.post('/admin/bootstrap', ah(async (req, res) => {
    const userCount = ((await db.one('SELECT COUNT(*) as c FROM users')) as { c: number }).c;
    if (userCount > 0) {
      res.status(403).json({ error: 'Un compte administrateur existe déjà.' });
      return;
    }

    const parsed = adminBootstrapSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const configuredPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
    if (configuredPasscode && parsed.data.bootstrapPasscode !== configuredPasscode) {
      res.status(403).json({ error: 'Code d’autorisation d’initialisation invalide.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = nowIso();
    const hash = await hashPasswordArgon2id(parsed.data.password);
    const email = parsed.data.email.toLowerCase();

    (await db.run(`INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, 'admin', 1, $5, $6)`, [id, email, hash, parsed.data.nom, now, now]));

    await logAudit({
      utilisateurId: id,
      utilisateurNom: parsed.data.nom,
      action: 'creation',
      entite: 'users',
      entiteId: id,
      details: { event: 'initial_admin_bootstrap', email },
    });

    const token = await signSessionToken({ sub: id, email, nom: parsed.data.nom, role: 'admin' });
    setSessionCookie(req, res, token);

    res.status(201).json({
      token,
      user: { id, email, nom: parsed.data.nom, role: 'admin' },
    });
  }));

  router.post('/admin/connexion', ah(async (req, res) => {
    const ip = getClientIp(req);
    const rl = checkRateLimit(loginRateBucket, ip, 8, 5 * 60 * 1000);
    if (!rl.allowed) {
      res.status(429).json({
        error: `Trop de tentatives de connexion. Réessayez dans ${rl.retryAfterSec} secondes.`,
      });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Identifiants invalides.' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = (await db.one('SELECT id, email, password_hash, nom, role, actif FROM users WHERE email = $1', [email])) as
      | { id: string; email: string; password_hash: string; nom: string; role: 'admin' | 'editeur'; actif: number }
      | undefined;

    if (!user || user.actif !== 1) {
      res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' });
      return;
    }

    const valid = await verifyPasswordArgon2id(parsed.data.password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Courriel ou mot de passe incorrect.' });
      return;
    }

    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      nom: user.nom,
      role: user.role,
    });
    setSessionCookie(req, res, token);

    await logAudit({
      utilisateurId: user.id,
      utilisateurNom: user.nom,
      action: 'connexion',
      entite: 'users',
      entiteId: user.id,
      details: { email: user.email },
    });

    res.json({
      token,
      user: { id: user.id, email: user.email, nom: user.nom, role: user.role },
    });
  }));

  router.post('/admin/deconnexion', ah(async (req, res) => {
    clearSessionCookie(req, res);
    res.json({ success: true });
  }));

  router.post('/admin/mot-de-passe-oublie', ah(async (req, res) => {
    const parsed = passwordForgotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Adresse courriel invalide.' });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const user = (await db.one('SELECT id, nom, email FROM users WHERE email = $1 AND actif = 1', [email])) as
      | { id: string; nom: string; email: string }
      | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      (await db.run(`INSERT INTO password_reset_tokens (token_hash, user_id, expires_at, used, created_at)
                    VALUES ($1, $2, $3, 0, $4)`, [tokenHash, user.id, expiresAt, nowIso()]));

      await dispatchTransactionalEmail({
        to: [user.email],
        subject: 'Agence CONCAM — Réinitialisation de votre mot de passe',
        text: `Bonjour ${user.nom},\n\nUtilisez ce code de réinitialisation (valide 1 heure) : ${rawToken}\n`,
      });
    }

    // Always return generic response to avoid user enumeration
    res.json({
      success: true,
      message: 'Si ce courriel est associé à un compte actif, les instructions de réinitialisation ont été envoyées.',
    });
  }));

  router.post('/admin/reinitialiser-mot-de-passe', ah(async (req, res) => {
    const parsed = passwordResetSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    const row = (await db.one('SELECT token_hash, user_id, expires_at, used FROM password_reset_tokens WHERE token_hash = $1', [tokenHash])) as
      | { token_hash: string; user_id: string; expires_at: string; used: number }
      | undefined;

    if (!row || row.used === 1 || new Date(row.expires_at).getTime() < Date.now()) {
      res.status(400).json({ error: 'Jeton de réinitialisation invalide ou expiré.' });
      return;
    }

    const newHash = await hashPasswordArgon2id(parsed.data.password);
    (await db.run('UPDATE users SET password_hash = $1, updated_at = $2 WHERE id = $3', [newHash, nowIso(), row.user_id]));
    (await db.run('UPDATE password_reset_tokens SET used = 1 WHERE token_hash = $1', [tokenHash]));

    res.json({ success: true, message: 'Mot de passe mis à jour avec succès.' });
  }));

  router.get('/admin/me', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    res.json({ user: req.adminUser });
  }));

  // Admin Users management (Admin role only)
  router.get('/admin/utilisateurs', requireAuth, requireAdmin, ah(async (_req, res) => {
    const users = (await db.all('SELECT id, email, nom, role, actif, created_at, updated_at FROM users ORDER BY created_at ASC'));
    res.json({ users });
  }));

  router.post('/admin/utilisateurs', requireAuth, requireAdmin, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = userCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const email = parsed.data.email.toLowerCase();
    const existing = (await db.one('SELECT id FROM users WHERE email = $1', [email]));
    if (existing) {
      res.status(409).json({ error: 'Un compte avec ce courriel existe déjà.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = nowIso();
    const hash = await hashPasswordArgon2id(parsed.data.password);
    (await db.run(`INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, $5, 1, $6, $7)`, [id, email, hash, parsed.data.nom, parsed.data.role, now, now]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'users',
      entiteId: id,
      details: { email, role: parsed.data.role },
    });

    res.status(201).json({ id, email, nom: parsed.data.nom, role: parsed.data.role, actif: 1 });
  }));

  router.patch('/admin/utilisateurs/:id', requireAuth, requireAdmin, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = userUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const existing = (await db.one('SELECT id, nom, role, actif FROM users WHERE id = $1', [req.params.id])) as
      | { id: string; nom: string; role: string; actif: number }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Utilisateur introuvable.' });
      return;
    }

    if (req.params.id === req.adminUser!.sub && parsed.data.actif === false) {
      res.status(400).json({ error: 'Vous ne pouvez pas désactiver votre propre compte administrateur.' });
      return;
    }

    const newNom = parsed.data.nom ?? existing.nom;
    const newRole = parsed.data.role ?? existing.role;
    const newActif = parsed.data.actif !== undefined ? (parsed.data.actif ? 1 : 0) : existing.actif;
    const now = nowIso();

    if (parsed.data.password) {
      const newHash = await hashPasswordArgon2id(parsed.data.password);
      (await db.run('UPDATE users SET nom = $1, role = $2, actif = $3, password_hash = $4, updated_at = $5 WHERE id = $6', [newNom,
        newRole,
        newActif,
        newHash,
        now,
        req.params.id,]));
    } else {
      (await db.run('UPDATE users SET nom = $1, role = $2, actif = $3, updated_at = $4 WHERE id = $5', [newNom,
        newRole,
        newActif,
        now,
        req.params.id,]));
    }

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'users',
      entiteId: String(req.params.id),
      details: { nom: newNom, role: newRole, actif: newActif },
    });

    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 2 : VUE D'ENSEMBLE
  // ==========================================
  router.get('/admin/dashboard', requireAuth, ah(async (_req, res) => {
    const newMessages = ((await db.one("SELECT COUNT(*) as c FROM message_contact WHERE statut = 'nouveau'")) as { c: number }).c;
    const totalMessages = ((await db.one('SELECT COUNT(*) as c FROM message_contact')) as { c: number }).c;
    const publishedFamilies = ((await db.one('SELECT COUNT(*) as c FROM famille_service WHERE deleted_at IS NULL AND publie = 1')) as { c: number }).c;
    const totalFamilies = ((await db.one('SELECT COUNT(*) as c FROM famille_service WHERE deleted_at IS NULL')) as { c: number }).c;
    const publishedServices = ((await db.one('SELECT COUNT(*) as c FROM sous_service WHERE deleted_at IS NULL AND publie = 1')) as { c: number }).c;
    const totalServices = ((await db.one('SELECT COUNT(*) as c FROM sous_service WHERE deleted_at IS NULL')) as { c: number }).c;
    const publishedGallery = ((await db.one('SELECT COUNT(*) as c FROM item_galerie WHERE deleted_at IS NULL AND publie = 1')) as { c: number }).c;
    const totalMedia = ((await db.one('SELECT COUNT(*) as c FROM media')) as { c: number }).c;
    const recentMedia = (await db.all('SELECT id, type, url, nom_fichier, texte_alternatif, created_at FROM media ORDER BY created_at DESC LIMIT 6'));
    const recentMessages = (await db.all('SELECT id, nom, organisation, famille_service, sujet, statut, created_at FROM message_contact ORDER BY created_at DESC LIMIT 5'));
    const recentAudit = (await db.all('SELECT id, utilisateur_nom, action, entite, entite_id, created_at FROM journal_audit ORDER BY created_at DESC LIMIT 8'));

    const chatbotRow = (await db.one('SELECT valeur_json FROM parametre_site WHERE cle = $1', ['chatbot_config'])) as { valeur_json: string } | undefined;
    const chatbotCfg: ChatbotConfig = chatbotRow
      ? (JSON.parse(chatbotRow.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    const activeChatbotQas = chatbotCfg.qas.filter((q) => q.actif).length;
    const totalChatbotQas = chatbotCfg.qas.length;

    res.json({
      stats: {
        newMessages,
        totalMessages,
        publishedFamilies,
        totalFamilies,
        publishedServices,
        totalServices,
        publishedGallery,
        totalMedia,
        activeChatbotQas,
        totalChatbotQas,
        chatbotEnabled: chatbotCfg.actif,
      },
      recentMedia,
      recentMessages,
      recentAudit,
    });
  }));

  // ==========================================
  // MODULE 3 : SERVICES (Familles & Sous-services)
  // ==========================================
  router.get('/admin/familles', requireAuth, ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const rows = (await db.all(`SELECT f.*, (SELECT COUNT(*) FROM sous_service s WHERE s.famille_id = f.id AND s.deleted_at IS NULL) as sous_services_count
                               FROM famille_service f
                               WHERE f.deleted_at IS NULL
                               ORDER BY f.position ASC, f.nom ASC`)) as Array<Record<string, unknown>>;

    res.json({
      familles: rows.map((f) => ({
        ...f,
        publie: f.publie === 1,
        media_couverture: f.media_couverture_id ? mediaMap.get(String(f.media_couverture_id)) ?? null : null,
      })),
    });
  }));

  router.post('/admin/familles', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = familleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const conflict = (await db.one('SELECT id FROM famille_service WHERE slug = $1 AND deleted_at IS NULL', [slug]));
    if (conflict) {
      res.status(409).json({ error: 'Une famille avec ce slug existe déjà.' });
      return;
    }

    const maxPos = ((await db.one('SELECT COALESCE(MAX(position), 0) as m FROM famille_service WHERE deleted_at IS NULL')) as { m: number }).m;
    const id = crypto.randomUUID();
    const now = nowIso();
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    (await db.run(`INSERT INTO famille_service (id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie, deleted_at, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NULL, $10, $11)`, [id, slug, d.nom, d.pole, d.position ?? maxPos + 1, d.resume, d.description_longue, d.media_couverture_id ?? null, publie, now, now]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'famille_service',
      entiteId: id,
      details: { nom: d.nom, slug },
    });

    res.status(201).json({ id, slug });
  }));

  router.patch('/admin/familles/reorder', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : null;
    if (!ids || ids.length === 0) {
      res.status(400).json({ error: 'Liste ordonnée requise.' });
      return;
    }
    const now = nowIso();
    // Une seule requête : le réordonnancement s'applique entièrement ou pas du tout.
    await db.run(
      `UPDATE famille_service AS f
       SET position = p.position, updated_at = $1
       FROM unnest($2::uuid[], $3::int[]) AS p(id, position)
       WHERE f.id = p.id`,
      [now, ids, ids.map((_id, idx) => idx + 1)],
    );

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'famille_service',
      entiteId: 'reorder',
      details: { count: ids.length },
    });
    res.json({ success: true });
  }));

  router.patch('/admin/familles/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM famille_service WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const parsed = familleInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }

    const d = parsed.data;
    const now = nowIso();
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);

    (await db.run(`UPDATE famille_service
                  SET nom = $1, slug = $2, pole = $3, position = $4, resume = $5, description_longue = $6, media_couverture_id = $7, publie = $8, updated_at = $9
                  WHERE id = $10`, [d.nom ?? String(existing.nom),
      d.slug ?? String(existing.slug),
      d.pole ?? String(existing.pole),
      d.position ?? Number(existing.position),
      d.resume ?? String(existing.resume),
      d.description_longue ?? String(existing.description_longue),
      d.media_couverture_id !== undefined ? d.media_couverture_id : (existing.media_couverture_id as string | null),
      nextPublie,
      now,
      String(req.params.id),]));

    const action =
      d.publie !== undefined && d.publie !== (existing.publie === 1)
        ? d.publie
          ? 'publication'
          : 'depublication'
        : 'modification';

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action,
      entite: 'famille_service',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  }));

  router.delete('/admin/familles/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT id, nom FROM famille_service WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Famille introuvable.' });
      return;
    }

    const countRow = (await db.one('SELECT COUNT(*) as c FROM sous_service WHERE famille_id = $1 AND deleted_at IS NULL', [req.params.id])) as { c: number };
    const guard = canDeleteFamily(countRow.c);
    if (!guard.allowed) {
      res.status(409).json({ error: guard.reason });
      return;
    }

    (await db.run('UPDATE famille_service SET deleted_at = $1, publie = 0, updated_at = $2 WHERE id = $3', [nowIso(),
      nowIso(),
      req.params.id,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'famille_service',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });

    res.json({ success: true });
  }));

  router.get('/admin/sous-services', requireAuth, ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const familleId = typeof req.query.famille_id === 'string' ? req.query.famille_id : '';
    const rows = (
      familleId
        ? (await db.all(`SELECT s.*, f.nom as famille_nom, f.slug as famille_slug
                        FROM sous_service s
                        JOIN famille_service f ON f.id = s.famille_id
                        WHERE s.deleted_at IS NULL AND s.famille_id = $1
                        ORDER BY s.position ASC, s.nom ASC`, [familleId]))
        : (await db.all(`SELECT s.*, f.nom as famille_nom, f.slug as famille_slug
                        FROM sous_service s
                        JOIN famille_service f ON f.id = s.famille_id
                        WHERE s.deleted_at IS NULL
                        ORDER BY f.position ASC, s.position ASC, s.nom ASC`))
    ) as Array<Record<string, unknown>>;

    res.json({
      sous_services: rows.map((s) => {
        const imageIds = JSON.parse(String(s.images_json || '[]')) as string[];
        return {
          id: s.id,
          famille_id: s.famille_id,
          famille_nom: s.famille_nom,
          famille_slug: s.famille_slug,
          slug: s.slug,
          nom: s.nom,
          description: s.description,
          options: JSON.parse(String(s.options_json || '[]')),
          usages: JSON.parse(String(s.usages_json || '[]')),
          images_ids: imageIds,
          images: imageIds.map((mid) => mediaMap.get(mid)).filter(Boolean),
          associes_ids: JSON.parse(String(s.associes_json || '[]')),
          position: s.position,
          publie: s.publie === 1,
          updated_at: s.updated_at,
        };
      }),
    });
  }));

  router.post('/admin/sous-services', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = sousServiceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const conflict = (await db.one('SELECT id FROM sous_service WHERE famille_id = $1 AND slug = $2 AND deleted_at IS NULL', [d.famille_id, slug]));
    if (conflict) {
      res.status(409).json({ error: 'Un sous-service avec ce slug existe déjà dans cette famille.' });
      return;
    }

    const maxPos = (
      (await db.one('SELECT COALESCE(MAX(position), 0) as m FROM sous_service WHERE famille_id = $1 AND deleted_at IS NULL', [d.famille_id])) as { m: number }
    ).m;

    const id = crypto.randomUUID();
    const now = nowIso();
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    (await db.run(`INSERT INTO sous_service (id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position, publie, deleted_at, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NULL, $12, $13)`, [id,
      d.famille_id,
      slug,
      d.nom,
      d.description,
      JSON.stringify(d.options),
      JSON.stringify(d.usages),
      JSON.stringify(d.images_ids),
      JSON.stringify(d.associes_ids),
      d.position ?? maxPos + 1,
      publie,
      now,
      now,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'sous_service',
      entiteId: id,
      details: { nom: d.nom, famille_id: d.famille_id },
    });

    res.status(201).json({ id, slug });
  }));

  router.patch('/admin/sous-services/reorder', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : null;
    if (!ids || ids.length === 0) {
      res.status(400).json({ error: 'Liste ordonnée requise.' });
      return;
    }
    const now = nowIso();
    // Une seule requête : le réordonnancement s'applique entièrement ou pas du tout.
    await db.run(
      `UPDATE sous_service AS s
       SET position = p.position, updated_at = $1
       FROM unnest($2::uuid[], $3::int[]) AS p(id, position)
       WHERE s.id = p.id`,
      [now, ids, ids.map((_id, idx) => idx + 1)],
    );

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'sous_service',
      entiteId: 'reorder',
      details: { count: ids.length },
    });
    res.json({ success: true });
  }));

  router.patch('/admin/sous-services/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM sous_service WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Sous-service introuvable.' });
      return;
    }

    const parsed = sousServiceInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const now = nowIso();
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);

    (await db.run(`UPDATE sous_service
                  SET famille_id = $1, slug = $2, nom = $3, description = $4, options_json = $5, usages_json = $6, images_json = $7, associes_json = $8, position = $9, publie = $10, updated_at = $11
                  WHERE id = $12`, [d.famille_id ?? String(existing.famille_id),
      d.slug ?? String(existing.slug),
      d.nom ?? String(existing.nom),
      d.description ?? String(existing.description),
      d.options ? JSON.stringify(d.options) : String(existing.options_json),
      d.usages ? JSON.stringify(d.usages) : String(existing.usages_json),
      d.images_ids ? JSON.stringify(d.images_ids) : String(existing.images_json),
      d.associes_ids ? JSON.stringify(d.associes_ids) : String(existing.associes_json),
      d.position ?? Number(existing.position),
      nextPublie,
      now,
      String(req.params.id),]));

    const action =
      d.publie !== undefined && d.publie !== (existing.publie === 1)
        ? d.publie
          ? 'publication'
          : 'depublication'
        : 'modification';

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action,
      entite: 'sous_service',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  }));

  router.delete('/admin/sous-services/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT id, nom FROM sous_service WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Sous-service introuvable.' });
      return;
    }

    (await db.run('UPDATE sous_service SET deleted_at = $1, publie = 0, updated_at = $2 WHERE id = $3', [nowIso(),
      nowIso(),
      req.params.id,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'sous_service',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });

    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 4 : GALERIE & ALBUMS
  // ==========================================
  router.get('/admin/albums', requireAuth, ah(async (_req, res) => {
    const albums = (await db.all(`SELECT a.*, f.nom as famille_nom,
                                 (SELECT COUNT(*) FROM item_galerie i WHERE i.album_id = a.id AND i.deleted_at IS NULL) as items_count
                                FROM album_galerie a
                                LEFT JOIN famille_service f ON f.id = a.famille_id
                                WHERE a.deleted_at IS NULL
                                ORDER BY a.position ASC, a.nom ASC`)) as Array<Record<string, unknown>>;

    res.json({
      albums: albums.map((a) => ({ ...a, publie: a.publie === 1 })),
    });
  }));

  router.post('/admin/albums', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = albumInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const slug = d.slug || slugify(d.nom);
    const id = crypto.randomUUID();
    const now = nowIso();
    const maxPos = ((await db.one('SELECT COALESCE(MAX(position), 0) as m FROM album_galerie WHERE deleted_at IS NULL')) as { m: number }).m;
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    (await db.run(`INSERT INTO album_galerie (id, slug, nom, famille_id, position, publie, deleted_at, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, $5, $6, NULL, $7, $8)`, [id, slug, d.nom, d.famille_id ?? null, d.position ?? maxPos + 1, publie, now, now]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'album_galerie',
      entiteId: id,
      details: { nom: d.nom },
    });

    res.status(201).json({ id, slug });
  }));

  router.patch('/admin/albums/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM album_galerie WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Album introuvable.' });
      return;
    }
    const parsed = albumInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);
    (await db.run(`UPDATE album_galerie SET nom = $1, slug = $2, famille_id = $3, position = $4, publie = $5, updated_at = $6 WHERE id = $7`, [d.nom ?? String(existing.nom),
      d.slug ?? String(existing.slug),
      d.famille_id !== undefined ? d.famille_id : (existing.famille_id as string | null),
      d.position ?? Number(existing.position),
      nextPublie,
      nowIso(),
      String(req.params.id),]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: d.publie !== undefined && d.publie !== (existing.publie === 1) ? (d.publie ? 'publication' : 'depublication') : 'modification',
      entite: 'album_galerie',
      entiteId: String(req.params.id),
      details: { nom: d.nom ?? existing.nom },
    });

    res.json({ success: true });
  }));

  router.delete('/admin/albums/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT id, nom FROM album_galerie WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | { id: string; nom: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Album introuvable.' });
      return;
    }
    const count = ((await db.one('SELECT COUNT(*) as c FROM item_galerie WHERE album_id = $1 AND deleted_at IS NULL', [req.params.id])) as { c: number }).c;
    if (count > 0) {
      res.status(409).json({ error: `Suppression refusée : cet album contient encore ${count} visuel(s).` });
      return;
    }
    (await db.run('UPDATE album_galerie SET deleted_at = $1, publie = 0, updated_at = $2 WHERE id = $3', [nowIso(), nowIso(), req.params.id]));
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'album_galerie',
      entiteId: String(req.params.id),
      details: { nom: existing.nom },
    });
    res.json({ success: true });
  }));

  router.get('/admin/galerie', requireAuth, ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const items = (await db.all(`SELECT i.*, f.nom as famille_nom, a.nom as album_nom
                                FROM item_galerie i
                                LEFT JOIN famille_service f ON f.id = i.famille_id
                                LEFT JOIN album_galerie a ON a.id = i.album_id
                                WHERE i.deleted_at IS NULL
                                ORDER BY i.position ASC, i.created_at DESC`)) as Array<Record<string, unknown>>;

    res.json({
      items: items.map((i) => ({
        ...i,
        publie: i.publie === 1,
        media: mediaMap.get(String(i.media_id)) ?? null,
      })),
    });
  }));

  router.post('/admin/galerie', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = itemGalerieInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const id = crypto.randomUUID();
    const now = nowIso();
    const maxPos = ((await db.one('SELECT COALESCE(MAX(position), 0) as m FROM item_galerie WHERE deleted_at IS NULL')) as { m: number }).m;
    const publie = d.publie !== undefined ? (d.publie ? 1 : 0) : 0;

    (await db.run(`INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, $9, $10)`, [id, d.album_id ?? null, d.famille_id ?? null, d.media_id, d.titre, d.legende, d.position ?? maxPos + 1, publie, now, now]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'item_galerie',
      entiteId: id,
      details: { titre: d.titre },
    });

    res.status(201).json({ id });
  }));

  router.patch('/admin/galerie/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM item_galerie WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Élément introuvable.' });
      return;
    }
    const parsed = itemGalerieInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const d = parsed.data;
    const nextPublie = d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie);
    (await db.run(`UPDATE item_galerie SET album_id = $1, famille_id = $2, media_id = $3, titre = $4, legende = $5, position = $6, publie = $7, updated_at = $8 WHERE id = $9`, [d.album_id !== undefined ? d.album_id : (existing.album_id as string | null),
      d.famille_id !== undefined ? d.famille_id : (existing.famille_id as string | null),
      d.media_id ?? String(existing.media_id),
      d.titre ?? String(existing.titre),
      d.legende ?? String(existing.legende),
      d.position ?? Number(existing.position),
      nextPublie,
      nowIso(),
      String(req.params.id),]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: d.publie !== undefined && d.publie !== (existing.publie === 1) ? (d.publie ? 'publication' : 'depublication') : 'modification',
      entite: 'item_galerie',
      entiteId: String(req.params.id),
      details: { titre: d.titre ?? existing.titre },
    });

    res.json({ success: true });
  }));

  router.delete('/admin/galerie/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT id, titre FROM item_galerie WHERE id = $1 AND deleted_at IS NULL', [req.params.id])) as
      | { id: string; titre: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Élément introuvable.' });
      return;
    }
    (await db.run('UPDATE item_galerie SET deleted_at = $1, publie = 0, updated_at = $2 WHERE id = $3', [nowIso(), nowIso(), req.params.id]));
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'item_galerie',
      entiteId: String(req.params.id),
      details: { titre: existing.titre },
    });
    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 5 : PAGE CONTACT (Paramètres)
  // ==========================================
  router.patch('/admin/parametres', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = contactSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Paramètres invalides.' });
      return;
    }
    (await db.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [JSON.stringify(parsed.data),
      nowIso(),
      'contact_info',]));
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'parametre_site',
      entiteId: 'contact_info',
      details: { adresse: parsed.data.adresse },
    });
    res.json({ success: true, contact: parsed.data });
  }));

  router.get('/admin/vitrine', requireAuth, ah(async (_req, res) => {
    const row = (await db.one('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = $1', ['vitrine_experience'])) as { valeur_json: string; updated_at: string } | undefined;
    const config = row ? JSON.parse(row.valeur_json) : DEFAULT_VITRINE_EXPERIENCE;
    res.json({ config, updated_at: row?.updated_at ?? null });
  }));

  router.patch('/admin/vitrine', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = vitrineExperienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Configuration vitrine invalide.' });
      return;
    }
    const now = nowIso();
    const exists = (await db.one('SELECT cle FROM parametre_site WHERE cle = $1', ['vitrine_experience']));
    if (exists) {
      (await db.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [JSON.stringify(parsed.data),
        now,
        'vitrine_experience',]));
    } else {
      (await db.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', ['vitrine_experience',
        JSON.stringify(parsed.data),
        now,]));
    }

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'parametre_site',
      entiteId: 'vitrine_experience',
      details: {
        carousels: Object.keys(parsed.data.hero_carousels).length,
        parallax: parsed.data.parallax_videos.length,
        portraitDocks: parsed.data.portrait_docks.length,
      },
    });
    res.json({ success: true, config: parsed.data });
  }));

  router.get('/admin/chatbot', requireAuth, ah(async (_req, res) => {
    const row = (await db.one('SELECT valeur_json, updated_at FROM parametre_site WHERE cle = $1', ['chatbot_config'])) as { valeur_json: string; updated_at: string } | undefined;
    const config: ChatbotConfig = row
      ? (JSON.parse(row.valeur_json) as ChatbotConfig)
      : DEFAULT_CHATBOT_CONFIG;
    res.json({ config, updated_at: row?.updated_at ?? null });
  }));

  router.patch('/admin/chatbot', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = chatbotConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Configuration chatbot invalide.' });
      return;
    }
    const now = nowIso();
    const normalized: ChatbotConfig = {
      ...parsed.data,
      qas: parsed.data.qas.map((qa, idx) => ({
        ...qa,
        ordre: idx + 1,
      })),
    };

    const exists = (await db.one('SELECT cle FROM parametre_site WHERE cle = $1', ['chatbot_config']));
    if (exists) {
      (await db.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [JSON.stringify(normalized),
        now,
        'chatbot_config',]));
    } else {
      (await db.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', ['chatbot_config',
        JSON.stringify(normalized),
        now,]));
    }

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'chatbot_faq',
      entiteId: 'chatbot_config',
      details: {
        actif: normalized.actif,
        totalQas: normalized.qas.length,
        activeQas: normalized.qas.filter((q) => q.actif).length,
      },
    });
    res.json({ success: true, config: normalized, updated_at: now });
  }));

  // ==========================================
  // MODULE 6 : CONTENUS ÉDITORIAUX (Pages)
  // ==========================================
  router.get('/admin/pages', requireAuth, ah(async (_req, res) => {
    const pages = (await db.all('SELECT id, slug, titre, hero_titre, hero_sous_titre, media_id, publie, updated_at FROM page ORDER BY slug ASC'));
    res.json({ pages });
  }));

  router.get('/admin/pages/:slug', requireAuth, ah(async (req, res) => {
    const mediaMap = await getMediaMap();
    const page = (await db.one('SELECT * FROM page WHERE slug = $1', [req.params.slug])) as Record<string, unknown> | undefined;
    if (!page) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }
    res.json({
      page: {
        ...page,
        publie: page.publie === 1,
        contenu_json: JSON.parse(String(page.contenu_json || '{}')),
        media: page.media_id ? mediaMap.get(String(page.media_id)) ?? null : null,
      },
    });
  }));

  router.patch('/admin/pages/:slug', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM page WHERE slug = $1', [req.params.slug])) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Page introuvable.' });
      return;
    }
    const parsed = pageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Contenu éditorial invalide.' });
      return;
    }
    const d = parsed.data;
    (await db.run(`UPDATE page SET titre = $1, hero_titre = $2, hero_sous_titre = $3, contenu_json = $4, media_id = $5, publie = $6, updated_at = $7 WHERE slug = $8`, [d.titre,
      d.hero_titre,
      d.hero_sous_titre,
      JSON.stringify(d.contenu_json),
      d.media_id !== undefined ? d.media_id : (existing.media_id as string | null),
      d.publie !== undefined ? (d.publie ? 1 : 0) : Number(existing.publie),
      nowIso(),
      String(req.params.slug),]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'page',
      entiteId: String(req.params.slug),
      details: { titre: d.titre },
    });

    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 7 : MESSAGERIE
  // ==========================================
  router.get('/admin/messages', requireAuth, ah(async (req, res) => {
    const statut = typeof req.query.statut === 'string' ? req.query.statut : '';
    const rows = statut && statut !== 'tous'
      ? (await db.all('SELECT * FROM message_contact WHERE statut = $1 ORDER BY created_at DESC', [statut]))
      : (await db.all('SELECT * FROM message_contact ORDER BY created_at DESC'));
    res.json({ messages: rows });
  }));

  router.get('/admin/messages/export/csv', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const rows = (await db.all('SELECT * FROM message_contact ORDER BY created_at DESC')) as unknown as ContactMessageExportRow[];
    const csv = formatCsvMessages(rows);
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'export',
      entite: 'message_contact',
      entiteId: 'csv',
      details: { rows: rows.length },
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="concam-demandes-contact.csv"');
    res.send('\uFEFF' + csv);
  }));

  router.patch('/admin/messages/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM message_contact WHERE id = $1', [req.params.id])) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    const parsed = messageUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const nextStatut = parsed.data.statut ?? String(existing.statut);
    const nextNotes = parsed.data.notes_internes !== undefined ? parsed.data.notes_internes : String(existing.notes_internes);
    (await db.run('UPDATE message_contact SET statut = $1, notes_internes = $2, updated_at = $3 WHERE id = $4', [nextStatut,
      nextNotes,
      nowIso(),
      req.params.id,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { statut: nextStatut },
    });
    res.json({ success: true });
  }));

  router.post('/admin/messages/:id/repondre', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM message_contact WHERE id = $1', [req.params.id])) as
      | { id: string; courriel: string; nom: string; notes_internes: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    const parsed = messageReplySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Réponse invalide.' });
      return;
    }

    const emailResult = await dispatchTransactionalEmail({
      to: [existing.courriel],
      subject: parsed.data.sujet,
      text: parsed.data.message,
    });

    const noteLine = `[Réponse par ${req.adminUser!.nom} le ${new Date().toLocaleDateString('fr-FR')} — ${emailResult.status}]\n${parsed.data.message}`;
    const updatedNotes = existing.notes_internes ? `${existing.notes_internes}\n\n${noteLine}` : noteLine;
    (await db.run("UPDATE message_contact SET statut = 'traite', notes_internes = $1, updated_at = $2 WHERE id = $3", [updatedNotes,
      nowIso(),
      req.params.id,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { event: 'reply_sent', emailStatus: emailResult.status },
    });

    res.json({ success: true, emailStatus: emailResult.status });
  }));

  router.delete('/admin/messages/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT id, nom, piece_jointe_url FROM message_contact WHERE id = $1', [req.params.id])) as
      | { id: string; nom: string; piece_jointe_url: string | null }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Message introuvable.' });
      return;
    }
    await db.run('DELETE FROM message_contact WHERE id = $1', [req.params.id]);
    // La pièce jointe est une donnée personnelle du demandeur : elle disparaît avec le message.
    const pieceJointe = existing.piece_jointe_url?.replace('/uploads/', '');
    if (pieceJointe && isUploadName(pieceJointe)) {
      await deleteUpload(pieceJointe);
    }
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'message_contact',
      entiteId: String(req.params.id),
      details: { nom: existing.nom, rgpd: true },
    });
    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 8 : MÉDIATHÈQUE
  // ==========================================
  router.get('/admin/medias', requireAuth, ah(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const rows = (await db.all('SELECT * FROM media ORDER BY created_at DESC')) as Array<Record<string, unknown>>;
    const filtered = q
      ? rows.filter(
          (m) =>
            String(m.nom_fichier).toLowerCase().includes(q) ||
            String(m.texte_alternatif).toLowerCase().includes(q),
        )
      : rows;
    res.json({ medias: filtered });
  }));

  router.post(
    '/admin/medias',
    requireAuth,
    uploadMedia.single('file'),
    ah(async (req: AuthenticatedRequest, res) => {
      if (!req.file) {
        res.status(400).json({ error: 'Aucun fichier fourni.' });
        return;
      }

      const check = validateUploadFile(req.file.mimetype, req.file.size, 'media');
      if (!check.valid || !check.mediaType) {
        res.status(400).json({ error: check.error ?? 'Fichier refusé.' });
        return;
      }

      const altText = typeof req.body?.texte_alternatif === 'string' ? req.body.texte_alternatif.trim() : '';
      if (altText.length < 2) {
        res.status(400).json({ error: 'Un texte alternatif descriptif est obligatoire pour l’accessibilité.' });
        return;
      }

      const id = crypto.randomUUID();
      const now = nowIso();
      const name = makeUploadName(req.file.originalname);
      await saveUpload(name, req.file.mimetype, req.file.buffer);
      const url = `/uploads/${name}`;
      const nomFichier = typeof req.body?.nom_fichier === 'string' && req.body.nom_fichier.trim()
        ? req.body.nom_fichier.trim()
        : req.file.originalname;

      (await db.run(`INSERT INTO media (id, type, url, storage_key, nom_fichier, texte_alternatif, largeur, hauteur, poids, created_at, updated_at)
                    VALUES ($1, $2, $3, $4, $5, $6, NULL, NULL, $7, $8, $9)`, [id, check.mediaType, url, name, nomFichier, altText, req.file.size, now, now]));

      await logAudit({
        utilisateurId: req.adminUser!.sub,
        utilisateurNom: req.adminUser!.nom,
        action: 'creation',
        entite: 'media',
        entiteId: id,
        details: { nom_fichier: nomFichier, type: check.mediaType, poids: req.file.size },
      });

      res.status(201).json({
        media: {
          id,
          type: check.mediaType,
          url,
          nom_fichier: nomFichier,
          texte_alternatif: altText,
          poids: req.file.size,
          created_at: now,
        },
      });
    }),
  );

  router.patch('/admin/medias/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM media WHERE id = $1', [req.params.id])) as Record<string, unknown> | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Média introuvable.' });
      return;
    }
    const parsed = mediaUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' });
      return;
    }
    const nextNom = parsed.data.nom_fichier ?? String(existing.nom_fichier);
    const nextAlt = parsed.data.texte_alternatif ?? String(existing.texte_alternatif);
    (await db.run('UPDATE media SET nom_fichier = $1, texte_alternatif = $2, updated_at = $3 WHERE id = $4', [nextNom,
      nextAlt,
      nowIso(),
      req.params.id,]));

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'media',
      entiteId: String(req.params.id),
      details: { nom_fichier: nextNom },
    });

    res.json({ success: true });
  }));

  router.delete('/admin/medias/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existing = (await db.one('SELECT * FROM media WHERE id = $1', [req.params.id])) as
      | { id: string; storage_key: string; nom_fichier: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Média introuvable.' });
      return;
    }

    const familyCoverIds = (
      (await db.all('SELECT media_couverture_id FROM famille_service WHERE deleted_at IS NULL AND media_couverture_id IS NOT NULL')) as Array<{ media_couverture_id: string }>
    ).map((r) => r.media_couverture_id);

    const subImageArrays = (await db.all('SELECT images_json FROM sous_service WHERE deleted_at IS NULL')) as Array<{ images_json: string }>;
    const subServiceImageIds = subImageArrays.flatMap((r) => JSON.parse(r.images_json || '[]') as string[]);

    const galleryMediaIds = (
      (await db.all('SELECT media_id FROM item_galerie WHERE deleted_at IS NULL')) as Array<{ media_id: string }>
    ).map((r) => r.media_id);

    const pageMediaIds = (
      (await db.all('SELECT media_id FROM page WHERE media_id IS NOT NULL')) as Array<{ media_id: string }>
    ).map((r) => r.media_id);

    const vitrineRow = (await db.one('SELECT valeur_json FROM parametre_site WHERE cle = $1', ['vitrine_experience'])) as { valeur_json: string } | undefined;
    const vitrineMediaIds: string[] = [];
    if (vitrineRow) {
      const cfg = JSON.parse(vitrineRow.valeur_json) as VitrineExperienceConfig;
      for (const hc of Object.values(cfg.hero_carousels ?? {})) {
        vitrineMediaIds.push(...(hc.media_ids ?? []));
      }
      for (const px of cfg.parallax_videos ?? []) {
        if (px.media_id) vitrineMediaIds.push(px.media_id);
      }
      for (const dock of cfg.portrait_docks ?? []) {
        for (const v of dock.videos ?? []) {
          if (v.media_id) vitrineMediaIds.push(v.media_id);
        }
      }
    }

    const guard = canDeleteMedia(String(req.params.id), {
      familyCoverIds,
      subServiceImageIds,
      galleryMediaIds,
      pageMediaIds,
      vitrineMediaIds,
    });
    if (!guard.allowed) {
      res.status(409).json({ error: guard.reason });
      return;
    }

    await db.run('DELETE FROM media WHERE id = $1', [req.params.id]);
    if (!existing.storage_key.startsWith('seed/')) {
      await deleteUpload(existing.storage_key);
    }

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'media',
      entiteId: String(req.params.id),
      details: { nom_fichier: existing.nom_fichier },
    });

    res.json({ success: true });
  }));

  // ==========================================
  // MODULE 9 : JOURNAL D'AUDIT
  // ==========================================
  router.get('/admin/journal', requireAuth, ah(async (req, res) => {
    const entite = typeof req.query.entite === 'string' ? req.query.entite : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';
    let rows = (await db.all('SELECT * FROM journal_audit ORDER BY created_at DESC LIMIT 250')) as Array<
      Record<string, unknown>
    >;
    if (entite && entite !== 'toutes') {
      rows = rows.filter((r) => r.entite === entite);
    }
    if (date) {
      rows = rows.filter((r) => String(r.created_at).startsWith(date));
    }
    res.json({
      entries: rows.map((r) => ({
        ...r,
        details: JSON.parse(String(r.details_json || '{}')),
      })),
    });
  }));

  // ==========================================
  // MODULE 10 : BOUTIQUE (produits, commandes, livraison)
  // ==========================================
  router.get('/admin/produits', requireAuth, ah(async (_req, res) => {
    const mediaMap = await getMediaMap();
    const rows = (await db.all(
      `SELECT id, slug, nom, description, famille_slug, media_id, prix_achat_gnf, prix_location_jour_gnf,
              tarifs_json, vente_active, location_active, vierge, disponible, position, publie, deleted_at
       FROM produit WHERE deleted_at IS NULL ORDER BY position ASC, nom ASC`,
    )) as Array<Record<string, unknown>>;
    res.json({ produits: rows.map((r) => enrichirProduit(r, mediaMap)) });
  }));

  router.post('/admin/produits', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = produitInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Fiche produit invalide.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const d = parsed.data;
    const conflit = await db.one('SELECT id FROM produit WHERE slug = $1', [d.slug]);
    if (conflit) {
      res.status(409).json({ error: 'Ce slug de produit existe déjà.' });
      return;
    }
    const maxRow = await db.one<{ m: number | null }>('SELECT MAX(position) AS m FROM produit');
    const position = d.position ?? Number(maxRow?.m ?? 0) + 1;
    const id = crypto.randomUUID();
    await db.run(
      `INSERT INTO produit (id, slug, nom, description, famille_slug, media_id, prix_achat_gnf,
          prix_location_jour_gnf, tarifs_json, vente_active, location_active, vierge, disponible,
          position, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NULL, $16, $16)`,
      [
        id,
        d.slug,
        d.nom,
        d.description,
        d.famille_slug,
        d.media_id ?? null,
        d.prix_achat_gnf ?? null,
        d.prix_location_jour_gnf ?? null,
        d.tarifs && d.tarifs.length > 0 ? JSON.stringify(d.tarifs) : null,
        (d.vente_active ?? true) ? 1 : 0,
        (d.location_active ?? false) ? 1 : 0,
        (d.vierge ?? false) ? 1 : 0,
        (d.disponible ?? true) ? 1 : 0,
        position,
        (d.publie ?? true) ? 1 : 0,
        nowIso(),
      ],
    );
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'creation',
      entite: 'produit',
      entiteId: id,
      details: { nom: d.nom, slug: d.slug },
    });
    res.status(201).json({ id, slug: d.slug });
  }));

  router.patch('/admin/produits/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existant = await db.one<Record<string, unknown>>(
      'SELECT * FROM produit WHERE id = $1 AND deleted_at IS NULL',
      [req.params.id],
    );
    if (!existant) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    const parsed = produitInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Fiche produit invalide.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const d = parsed.data;
    await db.run(
      `UPDATE produit SET slug = $1, nom = $2, description = $3, famille_slug = $4, media_id = $5,
          prix_achat_gnf = $6, prix_location_jour_gnf = $7, tarifs_json = $8, vente_active = $9,
          location_active = $10, vierge = $11, disponible = $12, position = $13, publie = $14, updated_at = $15
       WHERE id = $16`,
      [
        d.slug ?? String(existant.slug),
        d.nom ?? String(existant.nom),
        d.description ?? String(existant.description ?? ''),
        d.famille_slug ?? String(existant.famille_slug ?? ''),
        d.media_id === undefined ? (existant.media_id as string | null) : d.media_id,
        d.prix_achat_gnf === undefined
          ? (existant.prix_achat_gnf === null || existant.prix_achat_gnf === undefined ? null : Number(existant.prix_achat_gnf))
          : d.prix_achat_gnf,
        d.prix_location_jour_gnf === undefined
          ? (existant.prix_location_jour_gnf === null || existant.prix_location_jour_gnf === undefined ? null : Number(existant.prix_location_jour_gnf))
          : d.prix_location_jour_gnf,
        d.vente_active === undefined ? Number(existant.vente_active) : d.vente_active ? 1 : 0,
        d.location_active === undefined ? Number(existant.location_active) : d.location_active ? 1 : 0,
        d.tarifs === undefined
          ? (existant.tarifs_json ?? null)
          : d.tarifs && d.tarifs.length > 0
            ? JSON.stringify(d.tarifs)
            : null,
        d.vierge === undefined ? Number(existant.vierge ?? 0) : d.vierge ? 1 : 0,
        d.disponible === undefined ? Number(existant.disponible ?? 1) : d.disponible ? 1 : 0,
        d.position ?? Number(existant.position),
        d.publie === undefined ? Number(existant.publie) : d.publie ? 1 : 0,
        nowIso(),
        req.params.id,
      ],
    );
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: d.publie === undefined ? 'modification' : d.publie ? 'publication' : 'depublication',
      entite: 'produit',
      entiteId: req.params.id,
      details: { nom: d.nom ?? existant.nom },
    });
    res.json({ success: true });
  }));

  router.delete('/admin/produits/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const existant = await db.one<{ nom: string }>('SELECT nom FROM produit WHERE id = $1 AND deleted_at IS NULL', [
      req.params.id,
    ]);
    if (!existant) {
      res.status(404).json({ error: 'Produit introuvable.' });
      return;
    }
    await db.run('UPDATE produit SET deleted_at = $1, publie = 0, updated_at = $2 WHERE id = $3', [
      nowIso(),
      nowIso(),
      req.params.id,
    ]);
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'suppression',
      entite: 'produit',
      entiteId: req.params.id,
      details: { nom: existant.nom },
    });
    res.json({ success: true });
  }));

  router.get('/admin/commandes', requireAuth, ah(async (_req, res) => {
    const rows = (await db.all('SELECT * FROM commande ORDER BY created_at DESC LIMIT 300')) as Array<
      Record<string, unknown>
    >;
    res.json({
      commandes: rows.map((r) => ({
        ...r,
        prix_unitaire_gnf: Number(r.prix_unitaire_gnf),
        sous_total_gnf: Number(r.sous_total_gnf),
        frais_livraison_gnf: Number(r.frais_livraison_gnf),
      })),
    });
  }));

  router.patch('/admin/commandes/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = commandeStatutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Statut invalide.' });
      return;
    }
    const existant = await db.one<{ reference: string }>('SELECT reference FROM commande WHERE id = $1', [
      req.params.id,
    ]);
    if (!existant) {
      res.status(404).json({ error: 'Commande introuvable.' });
      return;
    }
    await db.run('UPDATE commande SET statut = $1, updated_at = $2 WHERE id = $3', [
      parsed.data.statut,
      nowIso(),
      req.params.id,
    ]);
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'commande',
      entiteId: existant.reference,
      details: { statut: parsed.data.statut },
    });
    res.json({ success: true });
  }));

  router.get('/admin/boutique-config', requireAuth, ah(async (_req, res) => {
    res.json({ config: await loadBoutiqueConfig() });
  }));

  router.patch('/admin/boutique-config', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = boutiqueConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Configuration boutique invalide.',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    await db.run(
      `INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)
       ON CONFLICT (cle) DO UPDATE SET valeur_json = $2, updated_at = $3`,
      ['boutique_config', JSON.stringify(parsed.data), nowIso()],
    );
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'boutique_config',
      entiteId: 'boutique_config',
      details: { zones: parsed.data.zones_livraison.length },
    });
    res.json({ config: parsed.data });
  }));

  // Import CSV des grilles tarifaires dégressives : chaque ligne définit un palier
  // (slug;quantite_min;quantite_max;prix_achat_gnf;prix_location_jour_gnf) — quantite_max
  // vide = illimité. Les paliers sont regroupés par produit puis écrits en base.
  router.post('/admin/boutique/import-tarifs', requireAuth, uploadCsv.single('fichier'), ah(async (req: AuthenticatedRequest, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Aucun fichier CSV reçu (champ attendu : « fichier »).' });
      return;
    }
    const texte = req.file.buffer.toString('utf8').replace(/^\uFEFF/, '');
    const lignes = texte.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    if (lignes.length === 0) {
      res.status(400).json({ error: 'Le fichier CSV est vide.' });
      return;
    }

    const separateur = (lignes[0].match(/;/g)?.length ?? 0) >= (lignes[0].match(/,/g)?.length ?? 0) ? ';' : ',';
    const entetes = lignes[0].split(separateur).map((h) => h.trim().toLowerCase());
    const idxSlug = entetes.indexOf('slug');
    const idxMin = entetes.indexOf('quantite_min');
    const idxMax = entetes.indexOf('quantite_max');
    const idxPrixAchat = entetes.indexOf('prix_achat_gnf');
    const idxPrixLocation = entetes.indexOf('prix_location_jour_gnf');
    if (idxSlug < 0 || idxMin < 0 || idxPrixAchat < 0) {
      res.status(400).json({
        error: 'Entêtes CSV invalides. Colonnes attendues : slug;quantite_min;quantite_max;prix_achat_gnf;prix_location_jour_gnf',
      });
      return;
    }

    const grilles = new Map<string, Array<{ min: number; max: number | null; prix: number }>>();
    const locations = new Map<string, number>();
    const erreurs: string[] = [];
    let lignesLues = 0;

    for (let i = 1; i < lignes.length; i++) {
      const cellules = lignes[i].split(separateur).map((c) => c.trim());
      const slug = cellules[idxSlug] ?? '';
      if (!slug) {
        erreurs.push(`Ligne ${i + 1} : slug manquant.`);
        continue;
      }
      const min = Number(cellules[idxMin]);
      const prixAchat = Number((cellules[idxPrixAchat] ?? '').replace(/\s/g, ''));
      if (!Number.isFinite(min) || min < 1 || !Number.isFinite(prixAchat) || prixAchat < 0) {
        erreurs.push(`Ligne ${i + 1} (${slug}) : quantite_min ou prix_achat_gnf invalide.`);
        continue;
      }
      const maxBrut = idxMax >= 0 ? (cellules[idxMax] ?? '').replace(/\s/g, '') : '';
      const max = maxBrut === '' ? null : Number(maxBrut);
      if (max !== null && (!Number.isFinite(max) || max < min)) {
        erreurs.push(`Ligne ${i + 1} (${slug}) : quantite_max doit être ≥ quantite_min (ou vide = illimité).`);
        continue;
      }
      if (idxPrixLocation >= 0) {
        const locBrut = (cellules[idxPrixLocation] ?? '').replace(/\s/g, '');
        if (locBrut !== '' && Number.isFinite(Number(locBrut))) {
          locations.set(slug, Number(locBrut));
        }
      }
      const grille = grilles.get(slug) ?? [];
      grille.push({ min, max, prix: prixAchat });
      grilles.set(slug, grille);
      lignesLues += 1;
    }

    const produitsMisAJour: Array<{ slug: string; paliers: number }> = [];
    for (const [slug, grille] of grilles) {
      const grilleTriee = [...grille].sort((a, b) => a.min - b.min);
      const palierBase = grilleTriee.find((p) => p.min === 1);
      const produit = await db.one<{ id: string }>('SELECT id FROM produit WHERE slug = $1 AND deleted_at IS NULL', [slug]);
      if (!produit) {
        erreurs.push(`Produit introuvable : ${slug}`);
        continue;
      }
      const locTarif = locations.get(slug);
      await db.run(
        `UPDATE produit SET tarifs_json = $1,
            prix_achat_gnf = $2,
            prix_location_jour_gnf = $3,
            updated_at = $4
         WHERE id = $5`,
        [
          JSON.stringify(grilleTriee),
          palierBase ? palierBase.prix : null,
          locTarif ?? null,
          nowIso(),
          produit.id,
        ],
      );
      produitsMisAJour.push({ slug, paliers: grilleTriee.length });
    }

    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'produit',
      entiteId: 'import-csv-tarifs',
      details: { lignesLues, produits: produitsMisAJour.length },
    });

    res.json({ lignes_lues: lignesLues, produits_mis_a_jour: produitsMisAJour, erreurs });
  }));

  // ==========================================
  // MODULE 11 : STATISTIQUES DE VISITE
  // ==========================================
  router.get('/admin/statistiques', requireAuth, ah(async (req, res) => {
    const joursBrut = Number(req.query.jours ?? 7);
    const jours = [7, 30, 90].includes(joursBrut) ? joursBrut : 7;
    const depuis = new Date(Date.now() - jours * 24 * 60 * 60 * 1000).toISOString();

    const total30 = (await db.one<{ c: string }>(
      "SELECT COUNT(*) AS c FROM statistique_visite WHERE created_at >= NOW() - INTERVAL '30 days'",
    ))?.c ?? '0';
    const aujourdhui = (await db.one<{ c: string }>(
      'SELECT COUNT(*) AS c FROM statistique_visite WHERE created_at >= CURRENT_DATE',
    ))?.c ?? '0';
    const hier = (await db.one<{ c: string }>(
      "SELECT COUNT(*) AS c FROM statistique_visite WHERE created_at >= CURRENT_DATE - INTERVAL '1 day' AND created_at < CURRENT_DATE",
    ))?.c ?? '0';
    const uniques30 = (await db.one<{ c: string }>(
      "SELECT COUNT(DISTINCT session_id) AS c FROM statistique_visite WHERE created_at >= NOW() - INTERVAL '30 days' AND session_id <> ''",
    ))?.c ?? '0';

    const parChemin = (await db.all<{ chemin: string; total: string }>(
      `SELECT chemin, COUNT(*) AS total FROM statistique_visite
       WHERE created_at >= $1 GROUP BY chemin ORDER BY COUNT(*) DESC LIMIT 15`,
      [depuis],
    )) as Array<{ chemin: string; total: string }>;

    const parHeure = (await db.all<{ heure: string; total: string }>(
      `SELECT EXTRACT(HOUR FROM created_at)::int AS heure, COUNT(*) AS total
       FROM statistique_visite WHERE created_at >= $1 GROUP BY 1 ORDER BY 1`,
      [depuis],
    )) as Array<{ heure: string; total: string }>;

    const parJour = (await db.all<{ jour: string; total: string }>(
      `SELECT DATE(created_at)::text AS jour, COUNT(*) AS total
       FROM statistique_visite WHERE created_at >= $1 GROUP BY 1 ORDER BY 1`,
      [depuis],
    )) as Array<{ jour: string; total: string }>;

    const parAppareil = (await db.all<{ appareil: string; total: string }>(
      `SELECT appareil, COUNT(*) AS total FROM statistique_visite
       WHERE created_at >= $1 GROUP BY appareil ORDER BY COUNT(*) DESC`,
      [depuis],
    )) as Array<{ appareil: string; total: string }>;

    const recentes = (await db.all(
      'SELECT chemin, referrer, session_id, appareil, created_at FROM statistique_visite ORDER BY created_at DESC LIMIT 50',
    )) as Array<Record<string, unknown>>;

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      periode_jours: jours,
      kpis: {
        aujourdhui: Number(aujourdhui),
        hier: Number(hier),
        sept_jours: Number((await db.one<{ c: string }>(
          "SELECT COUNT(*) AS c FROM statistique_visite WHERE created_at >= NOW() - INTERVAL '7 days'",
        ))?.c ?? '0'),
        trente_jours: Number(total30),
        visiteurs_uniques_trente_jours: Number(uniques30),
      },
      par_chemin: parChemin.map((r) => ({ chemin: r.chemin, total: Number(r.total) })),
      par_heure: Array.from({ length: 24 }, (_, h) => ({
        heure: h,
        total: Number(parHeure.find((r) => Number(r.heure) === h)?.total ?? 0),
      })),
      par_jour: parJour.map((r) => ({ jour: r.jour, total: Number(r.total) })),
      par_appareil: parAppareil.map((r) => ({ appareil: r.appareil, total: Number(r.total) })),
      recentes: recentes.map((r) => ({
        chemin: String(r.chemin),
        referrer: String(r.referrer ?? ''),
        session_id: String(r.session_id ?? ''),
        appareil: String(r.appareil),
        created_at: String(r.created_at),
      })),
    });
  }));

  // ==========================================
  // MODULE 12 : COMMANDES DE SERVICES PRÉCIS
  // ==========================================
  router.get('/admin/commandes-services', requireAuth, ah(async (_req, res) => {
    const rows = (await db.all(
      'SELECT * FROM commande_service ORDER BY created_at DESC LIMIT 300',
    )) as Array<Record<string, unknown>>;
    res.json({
      commandes: rows.map((r) => ({
        ...r,
        quantite: r.quantite === null || r.quantite === undefined ? null : Number(r.quantite),
        options: Array.isArray(r.options_json) ? r.options_json : [],
      })),
    });
  }));

  router.patch('/admin/commandes-services/:id', requireAuth, ah(async (req: AuthenticatedRequest, res) => {
    const parsed = commandeServiceStatutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Statut invalide.' });
      return;
    }
    const existant = await db.one<{ reference: string }>(
      'SELECT reference FROM commande_service WHERE id = $1',
      [req.params.id],
    );
    if (!existant) {
      res.status(404).json({ error: 'Commande de service introuvable.' });
      return;
    }
    await db.run('UPDATE commande_service SET statut = $1, updated_at = $2 WHERE id = $3', [
      parsed.data.statut,
      nowIso(),
      req.params.id,
    ]);
    await logAudit({
      utilisateurId: req.adminUser!.sub,
      utilisateurNom: req.adminUser!.nom,
      action: 'modification',
      entite: 'commande_service',
      entiteId: existant.reference,
      details: { statut: parsed.data.statut },
    });
    res.json({ success: true });
  }));

  return router;
}
