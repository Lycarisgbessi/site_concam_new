import crypto from 'node:crypto';
import { BOOT_LOCK_KEY, nowIso, withTransaction, type Db } from './db.js';
import {
  SEED_MEDIA,
  SEED_MEDIA_SERVICES,
  SUB_SERVICE_IMAGES,
  FAMILY_COVER_UPDATES,
  SEED_FAMILIES,
  SEED_SUB_SERVICES,
  OFFICIAL_CONTACT_SETTINGS,
  SEED_PAGES,
  DEFAULT_VITRINE_EXPERIENCE,
  DEFAULT_CHATBOT_CONFIG,
} from './seedData.js';
import { hashPasswordArgon2id } from './security.js';

/**
 * Installe les données de démonstration (médias, services, galerie, pages, paramètres).
 * Idempotent : chaque bloc ne s'applique que s'il est vide. Tout se joue dans une seule
 * transaction : le jeu de données s'installe entièrement ou pas du tout.
 */
export async function runSeed(): Promise<void> {
  await withTransaction((tx) => seed(tx), BOOT_LOCK_KEY);
}

async function seed(tx: Db): Promise<void> {
  const now = nowIso();

  // 1. Seed Media (idempotent per record so existing DBs pick up new seeded videos)
  for (const m of [...SEED_MEDIA, ...SEED_MEDIA_SERVICES]) {
    await tx.run(
      `INSERT INTO media (id, type, url, storage_key, nom_fichier, texte_alternatif, largeur, hauteur, poids, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO NOTHING`,
      [m.id, m.type, m.url, m.storage_key, m.nom_fichier, m.texte_alternatif, m.largeur, m.hauteur, m.poids, now, now],
    );
  }
  // Rafraîchit l'URL, la clé et le nom de chaque média seed : les visuels d'illustration
  // évoluent entre les versions et les bases déjà installées doivent suivre sans réinstallation.
  for (const m of [...SEED_MEDIA, ...SEED_MEDIA_SERVICES]) {
    await tx.run('UPDATE media SET url = $1, storage_key = $2, nom_fichier = $3 WHERE id = $4', [
      m.url,
      m.storage_key,
      m.nom_fichier,
      m.id,
    ]);
  }

  // 2. Seed 7 Families
  const familyCount = ((await tx.one('SELECT COUNT(*) as c FROM famille_service')) as { c: number }).c;
  const familyIdBySlug = new Map<string, string>();
  if (familyCount === 0) {
    for (const f of SEED_FAMILIES) {
      await tx.run(
        `INSERT INTO famille_service (id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie, deleted_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1, NULL, $9, $10)`,
        [f.id, f.slug, f.nom, f.pole, f.position, f.resume, f.description_longue, f.media_couverture_id, now, now],
      );
      familyIdBySlug.set(f.slug, f.id);
    }
  } else {
    const rows = (await tx.all('SELECT id, slug FROM famille_service')) as Array<{ id: string; slug: string }>;
    for (const r of rows) {
      familyIdBySlug.set(r.slug, r.id);
    }
  }

  // 3. Seed 68 Sub-Services
  const subCount = ((await tx.one('SELECT COUNT(*) as c FROM sous_service')) as { c: number }).c;
  if (subCount === 0) {
    const familyMediaMap = new Map<string, string>(
      SEED_FAMILIES.map((f) => [f.slug, f.media_couverture_id]),
    );

    const createdByFam = new Map<string, string[]>();
    const subRows: Array<{
      id: string;
      famille_id: string;
      familleSlug: string;
      slug: string;
      nom: string;
      description: string;
      options_json: string;
      usages_json: string;
      images_json: string;
      position: number;
    }> = [];

    const posCounter = new Map<string, number>();
    for (const s of SEED_SUB_SERVICES) {
      const famId = familyIdBySlug.get(s.familleSlug);
      if (!famId) continue;
      const pos = (posCounter.get(s.familleSlug) ?? 0) + 1;
      posCounter.set(s.familleSlug, pos);

      const id = crypto.randomUUID();
      const coverId = familyMediaMap.get(s.familleSlug) ?? SEED_MEDIA[0].id;
      const secondaryByFamille: Record<string, string> = {
        'objets-publicitaires': '11111111-1111-4111-8111-111111111103',
        'salon-et-evenementiel': '11111111-1111-4111-8111-111111111104',
      };
      const secondaryId = secondaryByFamille[s.familleSlug] ?? SEED_MEDIA[0].id;

      subRows.push({
        id,
        famille_id: famId,
        familleSlug: s.familleSlug,
        slug: s.slug,
        nom: s.nom,
        description: s.description,
        options_json: JSON.stringify(s.options),
        usages_json: JSON.stringify(s.usages),
        images_json: JSON.stringify([coverId, secondaryId]),
        position: pos,
      });

      const arr = createdByFam.get(s.familleSlug) ?? [];
      arr.push(id);
      createdByFam.set(s.familleSlug, arr);
    }

    for (const row of subRows) {
      const peers = (createdByFam.get(row.familleSlug) ?? []).filter((pid) => pid !== row.id);
      const associes = peers.slice(0, 3);
      await tx.run(
        `INSERT INTO sous_service (id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position, publie, deleted_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, NULL, $11, $12)`,
        [
          row.id,
          row.famille_id,
          row.slug,
          row.nom,
          row.description,
          row.options_json,
          row.usages_json,
          row.images_json,
          JSON.stringify(associes),
          row.position,
          now,
          now,
        ],
      );
    }
  }

  // 4. Seed Gallery Albums & Items
  const albumCount = ((await tx.one('SELECT COUNT(*) as c FROM album_galerie')) as { c: number }).c;
  if (albumCount === 0) {
    const galleryShowcases: Array<{
      familleSlug: string;
      albumNom: string;
      items: Array<{ mediaId: string; titre: string; legende: string }>;
    }> = [
      {
        familleSlug: 'objets-publicitaires',
        albumNom: 'Campagnes Objets & Textiles Corporate',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111103',
            titre: 'Pack bienvenue collaborateurs — Conakry',
            legende: 'Coffret rouge sur mesure avec polo brodé, mug céramique, sac tote et clé USB gravée.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Coffret direction & papeterie exécutive',
            legende: 'Carnets rigides bordeaux, stylos gravés et clés USB personnalisées pour séminaire.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111103',
            titre: 'Textiles et sacs événementiels institutionnels',
            legende: 'Production série coton lourd avec marquage bicolore haute tenue.',
          },
        ],
      },
      {
        familleSlug: 'decoration-numerique',
        albumNom: 'Habillage d’Espaces & Studio',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Habillage mural géométrique & open-space',
            legende: 'Découpe vinyle architectural rouge CONCAM et panneaux acoustiques imprimés.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111105',
            titre: 'Vitrophanie et lettrage vitrine d’accueil',
            legende: 'Film dépoli sur cloisons vitrées et lettrage découpé haute précision.',
          },
        ],
      },
      {
        familleSlug: 'salon-et-evenementiel',
        albumNom: 'Forums Économiques & Stands',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Stand modulaire salon professionnel — Kaloum',
            legende: 'Mur d’image rétroéclairé, comptoir d’accueil et roll-ups coordonnés.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Espace presse et conférences institutionnelles',
            legende: 'Déploiement photocall anti-reflet, badges nominatifs et kits participants.',
          },
        ],
      },
      {
        familleSlug: 'presentoirs-et-affichage',
        albumNom: 'Roll-ups & Affichages Grand Format',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Série de roll-ups institutionnels 85x200 cm',
            legende: 'Impression quadri sur toile anti-curling avec structure aluminium lestée.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Panneau d’affichage rétroéclairé grand format',
            legende: 'Caisson LED homogène pour hall d’exposition et showroom.',
          },
        ],
      },
      {
        familleSlug: 'signaletique-entreprise',
        albumNom: 'Enseignes LED & Totems de Direction',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111105',
            titre: 'Enseigne 3D rétroéclairée & totem d’entrée',
            legende: 'Lettres boîtiers aluminium et totem directionnel multi-niveaux en hall vitré.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111101',
            titre: 'Signalétique intérieure & plaques de portes',
            legende: 'Fléchage directionnel cohérent sur l’ensemble des étages de bureaux.',
          },
        ],
      },
      {
        familleSlug: 'impression-papier',
        albumNom: 'Papeterie Prestige & Éditions Offset',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Identité papeterie : cartes, chemises et carnets',
            legende: 'Pelliculage soft-touch mat, gaufrage et reliure soignée pour dirigeants.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111104',
            titre: 'Brochures institutionnelles dos carré collé',
            legende: 'Impression offset quadri avec couverture 350 g pelliculée.',
          },
        ],
      },
      {
        familleSlug: 'presse-et-medias',
        albumNom: 'Magazine Réussite & Édition',
        items: [
          {
            mediaId: '11111111-1111-4111-8111-111111111106',
            titre: 'Magazine Réussite — Dossier Leadership & Entrepreneuriat',
            legende: 'Couverture et cahier spécial consacrés aux entrepreneurs et bâtisseurs guinéens.',
          },
          {
            mediaId: '11111111-1111-4111-8111-111111111102',
            titre: 'Rapports annuels et bulletins institutionnels',
            legende: 'Mise en page journalistique et impression haute définition.',
          },
        ],
      },
    ];

    let albumPos = 1;
    let itemPos = 1;
    for (const g of galleryShowcases) {
      const famId = familyIdBySlug.get(g.familleSlug) ?? null;
      const albumId = crypto.randomUUID();
      await tx.run(
        `INSERT INTO album_galerie (id, slug, nom, famille_id, position, publie, deleted_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 1, NULL, $6, $7)`,
        [albumId, `album-${g.familleSlug}`, g.albumNom, famId, albumPos++, now, now],
      );
      for (const it of g.items) {
        await tx.run(
          `INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 1, NULL, $8, $9)`,
          [crypto.randomUUID(), albumId, famId, it.mediaId, it.titre, it.legende, itemPos++, now, now],
        );
      }
    }
  }

  // 4bis. Photos réelles CONCAM (visuels fournis par l'agence) : ajout idempotent d'éléments
  // de galerie à identifiants fixes, y compris sur les bases déjà installées.
  const familleObjets = await tx.one<{ id: string }>('SELECT id FROM famille_service WHERE slug = $1', ['objets-publicitaires']);
  const photosReelles: Array<{ id: string; albumSlug: string; mediaId: string; titre: string; legende: string }> = [
    {
      id: '22222222-2222-4222-8222-222222222301',
      albumSlug: 'album-objets-publicitaires',
      mediaId: '11111111-1111-4111-8111-111111111107',
      titre: 'Stylos personnalisés CONCAM',
      legende: 'Stylos bicolores rouge et blanc, marquage tampographie haute précision du logo ampoule.',
    },
    {
      id: '22222222-2222-4222-8222-222222222302',
      albumSlug: 'album-objets-publicitaires',
      mediaId: '11111111-1111-4111-8111-111111111108',
      titre: 'Clés USB personnalisées CONCAM',
      legende: 'Clés USB métal brossé 8 à 64 Go, gravure logo — vos données, votre image, partout avec vous.',
    },
    {
      id: '22222222-2222-4222-8222-222222222303',
      albumSlug: 'album-objets-publicitaires',
      mediaId: '11111111-1111-4111-8111-111111111109',
      titre: 'Carnets personnalisés CONCAM',
      legende: 'Carnets à couverture rigide et spirale, personnalisés Communication & Press.',
    },
    {
      id: '22222222-2222-4222-8222-222222222304',
      albumSlug: 'album-objets-publicitaires',
      mediaId: '11111111-1111-4111-8111-111111111103',
      titre: 'Textiles et accessoires CONCAM',
      legende: 'Sacs en toile, sweats à capuche et bandanas imprimés aux couleurs de la marque.',
    },
  ];
  let photoPos = 90;
  for (const photo of photosReelles) {
    const album = await tx.one<{ id: string }>('SELECT id FROM album_galerie WHERE slug = $1', [photo.albumSlug]);
    if (!album) continue;
    await tx.run(
      `INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 1, NULL, $8, $8)
       ON CONFLICT (id) DO NOTHING`,
      [photo.id, album.id, familleObjets?.id ?? null, photo.mediaId, photo.titre, photo.legende, photoPos++, now],
    );
  }

  // 4ter. Héros d'accueil : vraies photos produits + motifs officiels (aucune diapositive
  // portant le texte CONCAM, qui doublait le titre superposé). Mise à jour idempotente.
  const accueilIds = [
    '11111111-1111-4111-8111-111111111103',
    '11111111-1111-4111-8111-111111111107',
    '11111111-1111-4111-8111-111111111108',
    '11111111-1111-4111-8111-111111111109',
    '11111111-1111-4111-8111-111111111104',
  ];
  const vitrineRow = await tx.one<{ valeur_json: string }>(
    'SELECT valeur_json FROM parametre_site WHERE cle = $1',
    ['vitrine_experience'],
  );
  if (vitrineRow) {
    const cfg = JSON.parse(vitrineRow.valeur_json) as {
      hero_carousels?: Record<string, { media_ids?: string[] }>;
    };
    if (
      cfg.hero_carousels?.accueil &&
      JSON.stringify(cfg.hero_carousels.accueil.media_ids) !== JSON.stringify(accueilIds)
    ) {
      cfg.hero_carousels.accueil.media_ids = accueilIds;
      await tx.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [
        JSON.stringify(cfg),
        now,
        'vitrine_experience',
      ]);
    }
  }

  // 4quater. Illustrations des sous-services (images fournies par l'agence) : on n'écrase
  // jamais une sélection faite dans l'admin — seules les combinaisons d'origine du jeu de
  // démonstration sont remplacées par l'image du produit.
  const estDOrigine = (ids: string[]) =>
    ids.length > 0 && ids.every((mid: string) => /^11111111-1111-4111-8111-1111111111(01|02|03|04|05|06|07|08|09|10)$/.test(mid));
  for (const lien of SUB_SERVICE_IMAGES) {
    const sub = await tx.one<{ id: string; images_json: string }>(
      `SELECT s.id, s.images_json
       FROM sous_service s JOIN famille_service f ON f.id = s.famille_id
       WHERE f.slug = $1 AND s.slug = $2 AND s.deleted_at IS NULL`,
      [lien.familleSlug, lien.subSlug],
    );
    if (!sub) continue;
    let actuelles: string[] = [];
    try {
      actuelles = JSON.parse(sub.images_json || '[]') as string[];
    } catch {
      actuelles = [];
    }
    if (estDOrigine(actuelles) && !actuelles.includes(lien.mediaId)) {
      await tx.run('UPDATE sous_service SET images_json = $1, updated_at = $2 WHERE id = $3', [
        JSON.stringify([lien.mediaId]),
        now,
        sub.id,
      ]);
    }
  }

  // Couvertures de familles : remplacées par une vraie illustration si encore d'origine.
  for (const cov of FAMILY_COVER_UPDATES) {
    const fam = await tx.one<{ id: string; media_couverture_id: string | null }>(
      'SELECT id, media_couverture_id FROM famille_service WHERE slug = $1 AND deleted_at IS NULL',
      [cov.familleSlug],
    );
    if (!fam || !fam.media_couverture_id) continue;
    if (estDOrigine([fam.media_couverture_id]) && fam.media_couverture_id !== cov.mediaId) {
      await tx.run('UPDATE famille_service SET media_couverture_id = $1, updated_at = $2 WHERE id = $3', [
        cov.mediaId,
        now,
        fam.id,
      ]);
    }
  }

  // 5. Seed Pages
  const pageCount = ((await tx.one('SELECT COUNT(*) as c FROM page')) as { c: number }).c;
  if (pageCount === 0) {
    for (const p of SEED_PAGES) {
      await tx.run(
        `INSERT INTO page (id, slug, titre, hero_titre, hero_sous_titre, contenu_json, media_id, publie, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 1, $8, $9)`,
        [
          crypto.randomUUID(),
          p.slug,
          p.titre,
          p.hero_titre,
          p.hero_sous_titre,
          JSON.stringify(p.contenu_json),
          p.media_id,
          now,
          now,
        ],
      );
    }
  }

  // 6. Seed Official Site Parameters & Vitrine Experience Config
  const paramExists = await tx.one('SELECT cle FROM parametre_site WHERE cle = $1', ['contact_info']);
  if (!paramExists) {
    await tx.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', [
      'contact_info',
      JSON.stringify(OFFICIAL_CONTACT_SETTINGS),
      now,
    ]);
  }
  const vitrineExists = await tx.one('SELECT cle FROM parametre_site WHERE cle = $1', ['vitrine_experience']);
  if (!vitrineExists) {
    await tx.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', [
      'vitrine_experience',
      JSON.stringify(DEFAULT_VITRINE_EXPERIENCE),
      now,
    ]);
  }
  const chatbotExists = await tx.one('SELECT cle FROM parametre_site WHERE cle = $1', ['chatbot_config']);
  if (!chatbotExists) {
    await tx.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', [
      'chatbot_config',
      JSON.stringify(DEFAULT_CHATBOT_CONFIG),
      now,
    ]);
  }

  // 7. Optional ENV bootstrap admin (only if explicitly configured via env vars)
  const envEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim();
  const envPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
  if (envEmail && envPassword && envPassword.length >= 12) {
    const userCount = ((await tx.one('SELECT COUNT(*) as c FROM users')) as { c: number }).c;
    if (userCount === 0) {
      const hash = await hashPasswordArgon2id(envPassword);
      await tx.run(
        `INSERT INTO users (id, email, password_hash, nom, role, actif, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'admin', 1, $5, $6)`,
        [crypto.randomUUID(), envEmail.toLowerCase(), hash, 'Administrateur CONCAM', now, now],
      );
    }
  }
}
