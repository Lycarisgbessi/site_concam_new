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
  SEED_PRODUITS,
  DEFAULT_BOUTIQUE_CONFIG,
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
            titre: 'Stand modulaire forums & séminaires — Kaloum',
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

  // 4ter. Héros d'accueil : uniquement les vraies photos produits (4 diapositives
  // nettes — aucun recadrage du bandeau, désormais retiré de tout le site).
  // Mise à jour idempotente.
  const accueilIds = [
    '11111111-1111-4111-8111-111111111103',
    '11111111-1111-4111-8111-111111111107',
    '11111111-1111-4111-8111-111111111108',
    '11111111-1111-4111-8111-111111111109',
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

  // 4quinquies. Contenus de pages : chiffres clés corrigés (« 2016 » seul, label
  // « Magazine Réussite », « 07 » sur deux chiffres), visuel du pôle Création
  // remplacé et frise a-propos illustrée par de vraies images. Idempotent : seules
  // les valeurs d'origine du jeu de démonstration sont réécrites.
  const anciensMediasDemo = [
    '11111111-1111-4111-8111-111111111101',
    '11111111-1111-4111-8111-111111111102',
    '11111111-1111-4111-8111-111111111104',
    '11111111-1111-4111-8111-111111111105',
    '11111111-1111-4111-8111-111111111106',
  ];
  for (const pageRow of (await tx.all<{ slug: string; contenu_json: string }>(
    'SELECT slug, contenu_json FROM page WHERE slug IN ($1, $2)',
    ['accueil', 'a-propos'],
  )) as Array<{ slug: string; contenu_json: string }>) {
    let contenu: Record<string, unknown>;
    try {
      contenu = JSON.parse(pageRow.contenu_json || '{}') as Record<string, unknown>;
    } catch {
      continue;
    }
    let modifie = false;

    if (pageRow.slug === 'accueil') {
      const chiffres = contenu.chiffres_cles as Array<Record<string, unknown>> | undefined;
      if (Array.isArray(chiffres)) {
        for (const c of chiffres) {
          if (c.label === 'Lancement du magazine Réussite') {
            c.label = 'Magazine Réussite';
            delete c.prefixe;
            modifie = true;
          }
          if (c.label === 'Familles de services' && c.valeur === 7 && !c.pad) {
            c.pad = 2;
            modifie = true;
          }
          if (c.label === 'Familles de services' && c.valeur === 7) {
            c.valeur = 10;
            modifie = true;
          }
          if (c.label === 'Année de création à Kaloum' && c.valeur === 2010) {
            c.valeur = 2012;
            c.label = 'Création de l’agence à Kaloum';
            modifie = true;
          }
          if (c.label === 'Solutions sur mesure') {
            c.valeur = 360;
            c.suffixe = '°';
            c.label = 'Approche 360°';
            modifie = true;
          }
          if (c.label === 'Magazine Réussite' && c.valeur === 2016) {
            c.label = 'Démarrage des activités';
            modifie = true;
          }
        }
      }
      const poles = contenu.deux_poles as Record<string, unknown> | undefined;
      if (poles && poles.creation_image_id === '11111111-1111-4111-8111-111111111102') {
        poles.creation_image_id = '11111111-1111-4111-8111-111111111412';
        modifie = true;
      }
    }

    if (pageRow.slug === 'accueil' && !contenu.quatre_poles) {
      // Deux pôles → quatre pôles : regroupement demandé avec l'arrivée des
      // nouvelles familles (conseil, audiovisuel, digital).
      contenu.quatre_poles = {
        titre: 'Quatre pôles d’expertise complémentaires',
        sous_titre:
          'Conseil, production, événementiel et technologies : toute la chaîne de valeur de la communication sous un même toit, à Kaloum.',
        poles: [
          {
            titre: 'Conseil & Médias',
            texte:
              'La stratégie avant tout : plans et campagnes de communication, gestion de l’image des personnalités et des produits, et un magazine qui porte la voix des décideurs africains.',
            image: '/src/assets/photos/service-conseil-en-communication.jpg',
            familles: 'Conseil en communication · Presse et médias',
            lien: '/services/conseil-en-communication',
          },
          {
            titre: 'Impression & Objets publicitaires',
            texte:
              'Impression numérique et offset haute fidélité, papeterie et objets fournis vierges ou marqués : vos supports produits au cœur de Kaloum, du BAT à la livraison.',
            image: '/src/assets/photos/service-carnets-autocopiants.jpg',
            familles: 'Impression papier · Objets publicitaires',
            lien: '/services/impression-papier',
          },
          {
            titre: 'Événementiel, Affichage & Signalétique',
            texte:
              'Forums et séminaires, présentoirs de tout type, enseignes LED et signalétique : structures conçues, fabriquées et posées par nos équipes techniques.',
            image: '/src/assets/photos/service-stands-modulaires-et-parapluies.jpg',
            familles: 'Forums, séminaires · Présentoirs · Signalétique d’entreprise',
            lien: '/services/salon-et-evenementiel',
          },
          {
            titre: 'Création visuelle & Digital',
            texte:
              'Décoration numérique, production audiovisuelle, sites web et logiciels sur mesure : la création et la technologie au service de votre image.',
            image: '/src/assets/photos/service-services-digitaux.jpg',
            familles: 'Décoration numérique · Contenu audiovisuel · Services digitaux',
            lien: '/services/services-digitaux',
          },
        ],
      };
      delete contenu.deux_poles;
      modifie = true;
    }

    if (pageRow.slug === 'a-propos') {
      const frise = contenu.frise_histoire as Array<Record<string, unknown>> | undefined;
      if (Array.isArray(frise)) {
        const remapFrise: Record<string, string> = {
          '2010': '11111111-1111-4111-8111-111111111416',
          'Octobre 2016': '11111111-1111-4111-8111-111111111501',
          'Mars 2025': '11111111-1111-4111-8111-111111111445',
        };
        for (const etape of frise) {
          const cible = remapFrise[String(etape.annee)];
          if (
            cible &&
            typeof etape.image_id === 'string' &&
            anciensMediasDemo.includes(etape.image_id) &&
            etape.image_id !== cible
          ) {
            etape.image_id = cible;
            modifie = true;
          }
          // L'agence a été créée en 2012 (démarrage des activités en 2016).
          if (String(etape.annee) === '2010') {
            etape.annee = '2012';
            modifie = true;
          }
        }
      }
    }

    if (modifie) {
      await tx.run('UPDATE page SET contenu_json = $1, updated_at = $2 WHERE slug = $3', [
        JSON.stringify(contenu),
        now,
        pageRow.slug,
      ]);
    }
  }

  // 4quinquies-bis. Surfaces de visite : retrait de la mention « presse » et positionnement
  // « agence de communication 360° ». Remplacements littéraux idempotents — seules les
  // valeurs d'origine du jeu de démonstration sont touchées, jamais un contenu admin.
  const REMPLACEMENTS_PRESSE: Array<[string, string]> = [
    ['Agence de Communication & Press · Kaloum, Conakry · Depuis 2010', 'Agence de communication 360° · Kaloum, Conakry · Depuis 2012'],
    ['signalétique architecturale et édition de presse à travers le magazine Réussite.', 'signalétique architecturale et l’édition du magazine Réussite.'],
    ['Presse & Édition', 'Édition'],
    ['Plus de quinze années d’excellence créative, d’impression et d’édition de presse à Conakry.', 'Plus de quatorze années d’excellence créative, d’impression et d’édition à Conakry.'],
    ['CONCAM SARL (« Communication et Press ») au cœur de Manquepas', 'CONCAM SARL, agence de communication 360°, au cœur de Manquepas'],
    ['Depuis 2010, notre conviction reste intacte', 'Depuis 2012, notre conviction reste intacte'],
    ['De l’objet publicitaire à la presse spécialisée', 'De l’objet publicitaire au magazine spécialisé'],
    ['Un catalogue complet de communication, impression, marquage, signalétique, événementiel et édition de presse.', 'Un catalogue complet de communication, impression, marquage, signalétique, événementiel et édition.'],
    ['stands événementiels, impression et presse.', 'stands événementiels, impression et édition.'],
    ['CONCAM SARL — Communication et Press, dirigée par', 'CONCAM SARL — Agence de communication 360°, dirigée par'],
    ['Depuis 2010, Agence CONCAM couvre 2 pôles', 'Depuis 2012, Agence CONCAM — agence de communication 360° — couvre 2 pôles'],
    ['édition de presse avec le magazine Réussite', 'édition du magazine Réussite'],
    ['(identité visuelle, signalétique, décoration numérique, édition du magazine Réussite) et Marquage & Impression (68 solutions réparties en 7 familles : objets publicitaires, décoration numérique, salon & événementiel, présentoirs, signalétique d’entreprise, impression papier, presse & médias)', '(identité visuelle, signalétique, décoration numérique, édition du magazine Réussite) et Marquage & Impression (68 solutions réparties en 7 familles : objets publicitaires, impression papier, forums & séminaires, présentoirs, décoration numérique, presse & médias, signalétique d’entreprise)'],
    // Localisation : l'agence est au carrefour Mvan, Kaloum (plus Manquepas)
    ['au cœur de Manquepas', 'au cœur de Kaloum, au carrefour Mvan'],
    ['rendez-nous visite à Manquepas, Kaloum', 'rendez-nous visite au carrefour Mvan, Kaloum'],
    ['Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum, Conakry, République de Guinée.', 'Carrefour Mvan, Commune de Kaloum, Conakry, République de Guinée.'],
    ['ateliers de Manquepas', 'ateliers de Kaloum (carrefour Mvan)'],
    ['situés à Manquepas, à environ 50 mètres de la Pharmacie Manquepas, Commune de Kaloum à Conakry', 'situés au carrefour Mvan, Commune de Kaloum, à Conakry'],
    ['(identité visuelle, signalétique, décoration numérique, édition du magazine Réussite) et Marquage & Impression (68 solutions réparties en 7 familles : objets publicitaires, impression papier, forums & séminaires, présentoirs, décoration numérique, presse & médias, signalétique d’entreprise)', '10 familles de services : conseil en communication, objets publicitaires, impression papier, forums & séminaires, présentoirs, décoration numérique, presse & médias, signalétique d’entreprise, création de contenu audiovisuel et services digitaux — soit 82 solutions sur mesure.'],
    ['Explorer nos 7 familles de services', 'Explorer nos 10 familles de services'],
  ];
  const appliquerRemplacements = (texte: string): string => {
    let sortie = texte;
    for (const [avant, apres] of REMPLACEMENTS_PRESSE) {
      if (sortie.includes(avant)) sortie = sortie.split(avant).join(apres);
    }
    return sortie;
  };
  for (const pageRow of (await tx.all<{ slug: string; hero_sous_titre: string; contenu_json: string }>(
    'SELECT slug, hero_sous_titre, contenu_json FROM page WHERE slug IN ($1, $2, $3, $4, $5)',
    ['accueil', 'a-propos', 'services', 'galerie', 'mentions-legales'],
  )) as Array<{ slug: string; hero_sous_titre: string; contenu_json: string }>) {
    const sousTitre = appliquerRemplacements(pageRow.hero_sous_titre ?? '');
    const contenu = appliquerRemplacements(pageRow.contenu_json ?? '');
    if (sousTitre !== pageRow.hero_sous_titre || contenu !== pageRow.contenu_json) {
      await tx.run('UPDATE page SET hero_sous_titre = $1, contenu_json = $2, updated_at = $3 WHERE slug = $4', [
        sousTitre,
        contenu,
        now,
        pageRow.slug,
      ]);
    }
  }
  const chatbotRows = await tx.all<{ valeur_json: string }>(
    'SELECT valeur_json FROM parametre_site WHERE cle = $1',
    ['chatbot_config'],
  );
  if (chatbotRows[0]) {
    const chatbotCorrige = appliquerRemplacements(chatbotRows[0].valeur_json);
    if (chatbotCorrige !== chatbotRows[0].valeur_json) {
      await tx.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [
        chatbotCorrige,
        now,
        'chatbot_config',
      ]);
    }
  }
  // Alts de médias de marque comportant l'ancienne dénomination.
  await tx.run(
    `UPDATE media SET texte_alternatif = 'Carnets personnalisés CONCAM, couverture rigide et spirale'
     WHERE id = $1 AND texte_alternatif = 'Carnets personnalisés CONCAM Communication & Press, couverture rigide et spirale'`,
    ['11111111-1111-4111-8111-111111111109'],
  );
  await tx.run(
    `UPDATE media SET texte_alternatif = 'Logo CONCAM blanc sur fond rouge — marque de l’agence de communication 360°'
     WHERE id = $1 AND texte_alternatif = 'Logo CONCAM blanc sur fond rouge — marque de l’agence de communication et presse'`,
    ['11111111-1111-4111-8111-111111111106'],
  );

  // Paramètre contact_info : adresse au carrefour Mvan (ancienne saisie « Manquepas » uniquement).
  const contactInfoRows = await tx.all<{ valeur_json: string }>(
    'SELECT valeur_json FROM parametre_site WHERE cle = $1',
    ['contact_info'],
  );
  if (contactInfoRows[0]) {
    let contactInfoModifie = false;
    try {
      const info = JSON.parse(contactInfoRows[0].valeur_json) as {
        adresse?: string;
        repere_carte?: string;
        latitude?: number;
        longitude?: number;
      };
      if (typeof info.adresse === 'string' && info.adresse.includes('Manquepas')) {
        info.adresse = 'Carrefour Mvan, Commune de Kaloum, Conakry — République de Guinée';
        contactInfoModifie = true;
      }
      if (
        typeof info.repere_carte === 'string' &&
        info.repere_carte.includes('carrefour Mvan') &&
        !info.repere_carte.includes('Plus Code')
      ) {
        info.repere_carte = 'Au carrefour Mvan (côté goudron), Kaloum — Plus Code G75Q+GM';
        contactInfoModifie = true;
      }
      if (info.latitude === 9.509167 && info.longitude === -13.712222) {
        info.latitude = 9.50881;
        info.longitude = -13.711074;
        contactInfoModifie = true;
      }
      if (contactInfoModifie) {
        await tx.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [
          JSON.stringify(info),
          now,
          'contact_info',
        ]);
      }
    } catch {
      // JSON illisible : on ne touche pas à la saisie.
    }
  }

  // 4quinquies-ter. Renommage de la famille événementielle : l'agence organise des
  // forums et séminaires, pas des salons. Idempotent (ancien nom uniquement).
  await tx.run(
    `UPDATE famille_service SET nom = 'Forums, séminaires et événementiel', updated_at = $1
     WHERE slug = 'salon-et-evenementiel' AND nom = 'Salon et événementiel'`,
    [now],
  );
  await tx.run(
    `UPDATE item_galerie SET titre = 'Stand modulaire forums & séminaires — Kaloum', updated_at = $1
     WHERE titre = 'Stand modulaire salon professionnel — Kaloum'`,
    [now],
  );

  // 4quinquies-quater. Ordre de priorité des familles demandé par l'agence :
  // objets publicitaires → impression papier → forums & séminaires → présentoirs
  // → décoration numérique → presse → signalétique. La réécriture ne s'applique
  // que si l'ancien ordre de démonstration est encore intact (jamais un
  // réordonnancement effectué depuis l'admin).
  const ORDRE_ANCIEN: Record<string, number> = {
    'objets-publicitaires': 1,
    'decoration-numerique': 2,
    'salon-et-evenementiel': 3,
    'presentoirs-et-affichage': 4,
    'signaletique-entreprise': 5,
    'impression-papier': 6,
    'presse-et-medias': 7,
  };
  const ORDRE_NOUVEAU: Record<string, number> = {
    'objets-publicitaires': 1,
    'impression-papier': 2,
    'salon-et-evenementiel': 3,
    'presentoirs-et-affichage': 4,
    'decoration-numerique': 5,
    'presse-et-medias': 6,
    'signaletique-entreprise': 7,
  };
  const famillesOrdre = (await tx.all<{ id: string; slug: string; position: number }>(
    'SELECT id, slug, position FROM famille_service WHERE deleted_at IS NULL',
  )) as Array<{ id: string; slug: string; position: number }>;
  const conformeAncien =
    famillesOrdre.length === 7 &&
    famillesOrdre.every((f) => ORDRE_ANCIEN[f.slug] === f.position);
  if (conformeAncien) {
    for (const f of famillesOrdre) {
      const nouvelle = ORDRE_NOUVEAU[f.slug];
      if (nouvelle && nouvelle !== f.position) {
        await tx.run('UPDATE famille_service SET position = $1, updated_at = $2 WHERE id = $3', [
          nouvelle,
          now,
          f.id,
        ]);
      }
    }
  }

  // 4quinquies-quinto. Couvertures corrigées : « Impression papier » affiche du papier
  // (feuilles de carnets autocopiants) et la famille presse affiche une vraie couverture
  // du magazine Réussite. Idempotent (ancien média uniquement).
  await tx.run(
    `UPDATE famille_service SET media_couverture_id = '11111111-1111-4111-8111-111111111458', updated_at = $1
     WHERE slug = 'impression-papier' AND media_couverture_id = '11111111-1111-4111-8111-111111111452'`,
    [now],
  );
  await tx.run(
    `UPDATE famille_service SET media_couverture_id = '11111111-1111-4111-8111-111111111505', updated_at = $1
     WHERE slug = 'presse-et-medias' AND media_couverture_id = '11111111-1111-4111-8111-111111111462'`,
    [now],
  );
  // Sous-service magazine : les vraies couvertures du magazine remplacent l'image conçue.
  const subMagazine = await tx.all<{ id: string; images_json: string }>(
    `SELECT s.id, s.images_json
     FROM sous_service s JOIN famille_service f ON f.id = s.famille_id
     WHERE f.slug = 'presse-et-medias' AND s.slug = 'magazine-reussite-insertions-et-publireportages' AND s.deleted_at IS NULL`,
  );
  if (subMagazine[0] && subMagazine[0].images_json.trim() === '["11111111-1111-4111-8111-111111111462"]') {
    await tx.run('UPDATE sous_service SET images_json = $1, updated_at = $2 WHERE id = $3', [
      '["11111111-1111-4111-8111-111111111505", "11111111-1111-4111-8111-111111111501"]',
      now,
      subMagazine[0].id,
    ]);
  }
  // Item galerie du magazine : vraie couverture au lieu de l'image conçue.
  await tx.run(
    `UPDATE item_galerie SET media_id = '11111111-1111-4111-8111-111111111505', updated_at = $1
     WHERE titre = 'Magazine Réussite — Dossier Leadership & Entrepreneuriat'
       AND media_id = '11111111-1111-4111-8111-111111111462'`,
    [now],
  );

  // 4sexies. Galerie : les éléments du jeu initial (medias 101-106, images tronquées
  // ou génériques) affichent désormais la vraie illustration de leur service.
  const GALERIE_REMAPPAGE: Array<{ titre: string; mediaId: string; anciens?: string[] }> = [
    { titre: 'Pack bienvenue collaborateurs — Conakry', mediaId: '11111111-1111-4111-8111-111111111410',
      // Ce premier élément du jeu initial partageait la photo textile (103) :
      // on l'élargit au coffret-cadeau, plus fidèle au titre.
      anciens: [...[
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111102',
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111106',
      ], '11111111-1111-4111-8111-111111111103'] },
    { titre: 'Coffret direction & papeterie exécutive', mediaId: '11111111-1111-4111-8111-111111111456' },
    { titre: 'Textiles et sacs événementiels institutionnels', mediaId: '11111111-1111-4111-8111-111111111407' },
    { titre: 'Habillage mural géométrique & open-space', mediaId: '11111111-1111-4111-8111-111111111418' },
    { titre: 'Vitrophanie et lettrage vitrine d’accueil', mediaId: '11111111-1111-4111-8111-111111111413' },
    { titre: 'Stand modulaire forums & séminaires — Kaloum', mediaId: '11111111-1111-4111-8111-111111111420' },
    { titre: 'Espace presse et conférences institutionnelles', mediaId: '11111111-1111-4111-8111-111111111445' },
    { titre: 'Série de roll-ups institutionnels 85x200 cm', mediaId: '11111111-1111-4111-8111-111111111446' },
    { titre: 'Panneau d’affichage rétroéclairé grand format', mediaId: '11111111-1111-4111-8111-111111111433' },
    { titre: 'Enseigne 3D rétroéclairée & totem d’entrée', mediaId: '11111111-1111-4111-8111-111111111436' },
    { titre: 'Signalétique intérieure & plaques de portes', mediaId: '11111111-1111-4111-8111-111111111438' },
    { titre: 'Identité papeterie : cartes, chemises et carnets', mediaId: '11111111-1111-4111-8111-111111111452' },
    { titre: 'Brochures institutionnelles dos carré collé', mediaId: '11111111-1111-4111-8111-111111111455' },
    { titre: 'Magazine Réussite — Dossier Leadership & Entrepreneuriat', mediaId: '11111111-1111-4111-8111-111111111505' },
    { titre: 'Rapports annuels et bulletins institutionnels', mediaId: '11111111-1111-4111-8111-111111111463' },
  ];
  for (const remap of GALERIE_REMAPPAGE) {
    await tx.run(
      `UPDATE item_galerie
       SET media_id = $1, updated_at = $2
       WHERE titre = $3 AND media_id = ANY($4::uuid[])`,
      [
        remap.mediaId,
        now,
        remap.titre,
        remap.anciens ?? anciensMediasDemo,
      ],
    );
  }

  // 4septies. Galerie : un élément ajouté pour chaque sous-service illustré restant,
  // rangé dans l'album de sa famille — la galerie couvre visuellement tout le catalogue.
  const GALERIE_AJOUTS: Array<{ id: string; familleSlug: string; subSlug: string; mediaId: string }> = [
    { id: '22222222-2222-4222-8222-222222222501', familleSlug: 'objets-publicitaires', subSlug: 'porte-cles-publicitaires', mediaId: '11111111-1111-4111-8111-111111111402' },
    { id: '22222222-2222-4222-8222-222222222502', familleSlug: 'objets-publicitaires', subSlug: 'mugs-et-tasses-personnalises', mediaId: '11111111-1111-4111-8111-111111111404' },
    { id: '22222222-2222-4222-8222-222222222503', familleSlug: 'objets-publicitaires', subSlug: 't-shirts-et-polos-personnalises', mediaId: '11111111-1111-4111-8111-111111111405' },
    { id: '22222222-2222-4222-8222-222222222504', familleSlug: 'objets-publicitaires', subSlug: 'casquettes-et-chapeaux-publicitaires', mediaId: '11111111-1111-4111-8111-111111111406' },
    { id: '22222222-2222-4222-8222-222222222505', familleSlug: 'objets-publicitaires', subSlug: 'parapluies-publicitaires', mediaId: '11111111-1111-4111-8111-111111111409' },
    { id: '22222222-2222-4222-8222-222222222506', familleSlug: 'objets-publicitaires', subSlug: 'power-banks-personnalises', mediaId: '11111111-1111-4111-8111-111111111442' },
    { id: '22222222-2222-4222-8222-222222222507', familleSlug: 'objets-publicitaires', subSlug: 'gourdes-et-bouteilles-isothermes', mediaId: '11111111-1111-4111-8111-111111111443' },
    { id: '22222222-2222-4222-8222-222222222511', familleSlug: 'decoration-numerique', subSlug: 'stickers-et-autocollants-decoupes', mediaId: '11111111-1111-4111-8111-111111111411' },
    { id: '22222222-2222-4222-8222-222222222512', familleSlug: 'decoration-numerique', subSlug: 'papier-peint-personnalise', mediaId: '11111111-1111-4111-8111-111111111412' },
    { id: '22222222-2222-4222-8222-222222222513', familleSlug: 'decoration-numerique', subSlug: 'total-covering-et-marquage-vehicules', mediaId: '11111111-1111-4111-8111-111111111414' },
    { id: '22222222-2222-4222-8222-222222222514', familleSlug: 'decoration-numerique', subSlug: 'tableaux-et-toiles-canvas', mediaId: '11111111-1111-4111-8111-111111111415' },
    { id: '22222222-2222-4222-8222-222222222515', familleSlug: 'decoration-numerique', subSlug: 'films-depolis-et-intimite', mediaId: '11111111-1111-4111-8111-111111111417' },
    { id: '22222222-2222-4222-8222-222222222516', familleSlug: 'decoration-numerique', subSlug: 'decoration-de-stands-interieurs', mediaId: '11111111-1111-4111-8111-111111111419' },
    { id: '22222222-2222-4222-8222-222222222521', familleSlug: 'salon-et-evenementiel', subSlug: 'comptoirs-accueil-personnalises', mediaId: '11111111-1111-4111-8111-111111111421' },
    { id: '22222222-2222-4222-8222-222222222522', familleSlug: 'salon-et-evenementiel', subSlug: 'arches-et-totems-evenementiels', mediaId: '11111111-1111-4111-8111-111111111422' },
    { id: '22222222-2222-4222-8222-222222222523', familleSlug: 'salon-et-evenementiel', subSlug: 'tapis-rouge-et-moquettes-imprimees', mediaId: '11111111-1111-4111-8111-111111111423' },
    { id: '22222222-2222-4222-8222-222222222524', familleSlug: 'salon-et-evenementiel', subSlug: 'tentes-et-barnums-publicitaires', mediaId: '11111111-1111-4111-8111-111111111426' },
    { id: '22222222-2222-4222-8222-222222222525', familleSlug: 'salon-et-evenementiel', subSlug: 'kits-complets-conference-seminaire', mediaId: '11111111-1111-4111-8111-111111111427' },
    { id: '22222222-2222-4222-8222-222222222531', familleSlug: 'presentoirs-et-affichage', subSlug: 'drapeaux-publicitaires-beach-flags', mediaId: '11111111-1111-4111-8111-111111111429' },
    { id: '22222222-2222-4222-8222-222222222532', familleSlug: 'presentoirs-et-affichage', subSlug: 'chevalets-de-rue-et-stop-trottoirs', mediaId: '11111111-1111-4111-8111-111111111431' },
    { id: '22222222-2222-4222-8222-222222222533', familleSlug: 'presentoirs-et-affichage', subSlug: 'porte-brochures-et-presentoirs-comptoir', mediaId: '11111111-1111-4111-8111-111111111432' },
    { id: '22222222-2222-4222-8222-222222222534', familleSlug: 'presentoirs-et-affichage', subSlug: 'totems-exterieurs-et-interieurs', mediaId: '11111111-1111-4111-8111-111111111434' },
    { id: '22222222-2222-4222-8222-222222222535', familleSlug: 'presentoirs-et-affichage', subSlug: 'baches-et-banderoles-grand-format', mediaId: '11111111-1111-4111-8111-111111111447' },
    { id: '22222222-2222-4222-8222-222222222541', familleSlug: 'signaletique-entreprise', subSlug: 'enseignes-non-lumineuses', mediaId: '11111111-1111-4111-8111-111111111437' },
    { id: '22222222-2222-4222-8222-222222222542', familleSlug: 'signaletique-entreprise', subSlug: 'panneaux-directionnels-et-flechage', mediaId: '11111111-1111-4111-8111-111111111439' },
    { id: '22222222-2222-4222-8222-222222222543', familleSlug: 'signaletique-entreprise', subSlug: 'signaletique-de-securite-et-incendie', mediaId: '11111111-1111-4111-8111-111111111440' },
    { id: '22222222-2222-4222-8222-222222222544', familleSlug: 'signaletique-entreprise', subSlug: 'totems-directionnels-de-site', mediaId: '11111111-1111-4111-8111-111111111441' },
    { id: '22222222-2222-4222-8222-222222222545', familleSlug: 'signaletique-entreprise', subSlug: 'numerotation-et-plaques-de-portes', mediaId: '11111111-1111-4111-8111-111111111449' },
    { id: '22222222-2222-4222-8222-222222222551', familleSlug: 'impression-papier', subSlug: 'flyers-et-tracts-promotionnels', mediaId: '11111111-1111-4111-8111-111111111453' },
    { id: '22222222-2222-4222-8222-222222222552', familleSlug: 'impression-papier', subSlug: 'depliants-2-ou-3-volets', mediaId: '11111111-1111-4111-8111-111111111454' },
    { id: '22222222-2222-4222-8222-222222222553', familleSlug: 'impression-papier', subSlug: 'chemises-a-rabats-personnalisees', mediaId: '11111111-1111-4111-8111-111111111457' },
    { id: '22222222-2222-4222-8222-222222222554', familleSlug: 'impression-papier', subSlug: 'calendriers-muraux-et-de-bureau', mediaId: '11111111-1111-4111-8111-111111111459' },
    { id: '22222222-2222-4222-8222-222222222555', familleSlug: 'impression-papier', subSlug: 'etiquettes-adhesives-en-planche-ou-rouleau', mediaId: '11111111-1111-4111-8111-111111111461' },
    { id: '22222222-2222-4222-8222-222222222561', familleSlug: 'presse-et-medias', subSlug: 'relations-presse-et-couverture-mediatique', mediaId: '11111111-1111-4111-8111-111111111464' },
  ];
  let ajoutPos = 150;
  for (const ajout of GALERIE_AJOUTS) {
    const ligne = await tx.all<{ nom: string; famille_id: string }>(
      `SELECT s.nom, f.id AS famille_id
       FROM sous_service s JOIN famille_service f ON f.id = s.famille_id
       WHERE f.slug = $1 AND s.slug = $2 AND s.deleted_at IS NULL`,
      [ajout.familleSlug, ajout.subSlug],
    );
    const sub = ligne[0];
    if (!sub) continue;
    const album = await tx.one<{ id: string } | undefined>(
      'SELECT id FROM album_galerie WHERE slug = $1',
      [`album-${ajout.familleSlug}`],
    );
    if (!album) continue;
    await tx.run(
      `INSERT INTO item_galerie (id, album_id, famille_id, media_id, titre, legende, position, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 1, NULL, $8, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        ajout.id,
        album.id,
        sub.famille_id,
        ajout.mediaId,
        sub.nom,
        `Exemple de production CONCAM — ${sub.nom}`,
        ajoutPos++,
        now,
      ],
    );
  }

  // 4huities. Listes héros des autres pages : les anciens jeux de démonstration
  // (recadrages du bandeau et flyer) laissent place aux vraies photos nettes.
  // Idempotent : une liste modifiée côté admin n'est jamais écrasée.
  const HERO_REMAPPAGES: Record<string, { ancien: string[]; nouveau: string[] }> = {
    services: {
      ancien: [
        '11111111-1111-4111-8111-111111111102',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111106',
      ],
      nouveau: [
        '11111111-1111-4111-8111-111111111418',
        '11111111-1111-4111-8111-111111111420',
        '11111111-1111-4111-8111-111111111436',
        '11111111-1111-4111-8111-111111111446',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111107',
      ],
    },
    'a-propos': {
      ancien: [
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111106',
        '11111111-1111-4111-8111-111111111104',
      ],
      nouveau: [
        '11111111-1111-4111-8111-111111111416',
        '11111111-1111-4111-8111-111111111445',
        '11111111-1111-4111-8111-111111111418',
      ],
    },
    galerie: {
      ancien: [
        '11111111-1111-4111-8111-111111111104',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111102',
      ],
      nouveau: [
        '11111111-1111-4111-8111-111111111446',
        '11111111-1111-4111-8111-111111111103',
        '11111111-1111-4111-8111-111111111430',
        '11111111-1111-4111-8111-111111111107',
      ],
    },
    contact: {
      ancien: [
        '11111111-1111-4111-8111-111111111105',
        '11111111-1111-4111-8111-111111111101',
        '11111111-1111-4111-8111-111111111102',
      ],
      nouveau: [
        '11111111-1111-4111-8111-111111111418',
        '11111111-1111-4111-8111-111111111107',
        '11111111-1111-4111-8111-111111111109',
      ],
    },
  };
  const vitrineHeroRow = await tx.all<{ valeur_json: string }>(
    'SELECT valeur_json FROM parametre_site WHERE cle = $1',
    ['vitrine_experience'],
  );
  if (vitrineHeroRow[0]) {
    const cfgHero = JSON.parse(vitrineHeroRow[0].valeur_json) as {
      hero_carousels?: Record<string, { media_ids?: string[] }>;
    };
    const heroCarousels = cfgHero.hero_carousels;
    let heroModifie = false;
    if (heroCarousels) {
      for (const [cle, remap] of Object.entries(HERO_REMAPPAGES)) {
        const actuelle = heroCarousels[cle]?.media_ids;
        if (actuelle && JSON.stringify(actuelle) === JSON.stringify(remap.ancien)) {
          heroCarousels[cle].media_ids = remap.nouveau;
          heroModifie = true;
        }
      }
    }
    if (heroModifie) {
      await tx.run('UPDATE parametre_site SET valeur_json = $1, updated_at = $2 WHERE cle = $3', [
        JSON.stringify(cfgHero),
        now,
        'vitrine_experience',
      ]);
    }
  }

  // 4nonies. Produits de la boutique : insertion unique (ON CONFLICT DO NOTHING) —
  // une fiche modifiée depuis le tableau de bord n'est jamais réécrite au démarrage.
  for (const produit of SEED_PRODUITS) {
    await tx.run(
      `INSERT INTO produit (id, slug, nom, description, famille_slug, media_id, prix_achat_gnf, prix_location_jour_gnf, vente_active, location_active, position, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1, NULL, $12, $12)
       ON CONFLICT (id) DO NOTHING`,
      [
        produit.id,
        produit.slug,
        produit.nom,
        produit.description,
        produit.familleSlug,
        produit.mediaId,
        produit.prixAchatGnf,
        produit.prixLocationJourGnf,
        produit.venteActive ? 1 : 0,
        produit.locationActive ? 1 : 0,
        produit.position,
        now,
      ],
    );
  }

  // 4decies. Produits vendus = produits VIERGES (sans marquage) : les images des
  // 7 articles vendus seuls passent aux illustrations vierges conçues dans la charte,
  // et le drapeau « vierge » est posé. Idempotent (ancien média uniquement).
  const VIERGES: Array<{ slug: string; ancienMedia: string; nouveauMedia: string }> = [
    { slug: 'stylos-publicitaires', ancienMedia: '11111111-1111-4111-8111-111111111107', nouveauMedia: '11111111-1111-4111-8111-111111111511' },
    { slug: 'mugs-tasses-personnalises', ancienMedia: '11111111-1111-4111-8111-111111111404', nouveauMedia: '11111111-1111-4111-8111-111111111512' },
    { slug: 't-shirts-polos-personnalises', ancienMedia: '11111111-1111-4111-8111-111111111405', nouveauMedia: '11111111-1111-4111-8111-111111111513' },
    { slug: 'casquettes-brodees', ancienMedia: '11111111-1111-4111-8111-111111111406', nouveauMedia: '11111111-1111-4111-8111-111111111514' },
    { slug: 'casquettes-vierges', ancienMedia: '11111111-1111-4111-8111-111111111406', nouveauMedia: '11111111-1111-4111-8111-111111111514' },
    { slug: 'sacs-tote-bags', ancienMedia: '11111111-1111-4111-8111-111111111407', nouveauMedia: '11111111-1111-4111-8111-111111111515' },
    { slug: 'cles-usb-personnalisees', ancienMedia: '11111111-1111-4111-8111-111111111108', nouveauMedia: '11111111-1111-4111-8111-111111111516' },
    { slug: 'carnets-personnalises', ancienMedia: '11111111-1111-4111-8111-111111111109', nouveauMedia: '11111111-1111-4111-8111-111111111517' },
  ];
  for (const v of VIERGES) {
    await tx.run(
      'UPDATE produit SET media_id = $1, updated_at = $2 WHERE slug = $3 AND media_id = $4::uuid',
      [v.nouveauMedia, now, v.slug, v.ancienMedia],
    );
    await tx.run(
      'UPDATE produit SET vierge = 1, updated_at = $1 WHERE slug = $2 AND vente_active = 1 AND location_active = 0',
      [now, v.slug],
    );
  }

  // 4endecies. Trois nouvelles familles : Conseil en communication (en tête de liste),
  // Création de contenu audiovisuel et Services digitaux. Insertion idempotente
  // (identifiants fixes) — les positions des familles existantes ne sont réécrites
  // que si l'ordre du lot précédent est encore intact.
  const NOUVELLES_FAMILLES: Array<{
    id: string;
    slug: string;
    nom: string;
    pole: string;
    position: number;
    resume: string;
    description_longue: string;
    media_couverture_id: string;
  }> = [
    {
      id: '22222222-2222-4222-8222-222222222210',
      slug: 'conseil-en-communication',
      nom: 'Conseil en communication',
      pole: 'Création et Design',
      position: 1,
      resume: 'Plan et stratégie de communication, gestion de l’image des personnalités et des produits : le conseil qui structure votre discours et renforce votre image.',
      description_longue: 'La réussite d’une communication commence par une feuille de route claire. Nos consultants élaborent votre plan et votre stratégie de communication, cadencent vos temps forts, sélectionnent les bons supports et assurent la gestion de l’image des personnalités comme des produits. Un accompagnement de bout en bout, du diagnostic initial à l’évaluation des retombées.',
      media_couverture_id: '11111111-1111-4111-8111-111111111521',
    },
    {
      id: '22222222-2222-4222-8222-222222222211',
      slug: 'creation-contenu-audiovisuel',
      nom: 'Création de contenu audiovisuel',
      pole: 'Création et Design',
      position: 9,
      resume: 'Production audiovisuelle intégrale : capsules, clips, couverture d’événements, motion design, photographie et post-production au service de votre image.',
      description_longue: 'Du script au montage final, notre studio produit vos contenus audiovisuels : capsules institutionnelles, clips et spots publicitaires, couvertures d’événements, motion design, photographie professionnelle et post-production soignée. Des images qui parlent, diffusables à la télévision, sur les réseaux et lors de vos temps forts.',
      media_couverture_id: '11111111-1111-4111-8111-111111111522',
    },
    {
      id: '22222222-2222-4222-8222-222222222212',
      slug: 'services-digitaux',
      nom: 'Services digitaux',
      pole: 'Création et Design',
      position: 10,
      resume: 'Sites web sur mesure avec tableaux de bord, applications mobiles, logiciels de gestion et workflows internes — en ligne comme hors ligne.',
      description_longue: 'CONCAM conçoit et développe vos outils digitaux : sites web et plateformes full stack avec tableaux de bord, applications mobiles, logiciels de gestion interne ou institutionnels fonctionnant en ligne comme hors ligne, et systèmes de workflow qui automatisent vos process. Une équipe unique qui parle autant design que données.',
      media_couverture_id: '11111111-1111-4111-8111-111111111523',
    },
  ];
  for (const famille of NOUVELLES_FAMILLES) {
    await tx.run(
      `INSERT INTO famille_service (id, slug, nom, pole, position, resume, description_longue, media_couverture_id, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1, NULL, $9, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        famille.id,
        famille.slug,
        famille.nom,
        famille.pole,
        famille.position,
        famille.resume,
        famille.description_longue,
        famille.media_couverture_id,
        now,
      ],
    );
  }

  // Réordonnancement des familles existantes (protégé : uniquement si l'ancien ordre
  // de démonstration est encore intact) — le conseil passe en tête de liste.
  const ORDRE_LOT_PRECEDENT: Record<string, number> = {
    'objets-publicitaires': 1,
    'impression-papier': 2,
    'salon-et-evenementiel': 3,
    'presentoirs-et-affichage': 4,
    'decoration-numerique': 5,
    'presse-et-medias': 6,
    'signaletique-entreprise': 7,
  };
  const ORDRE_FINAL_EXISTANTES: Record<string, number> = {
    'objets-publicitaires': 2,
    'impression-papier': 3,
    'salon-et-evenementiel': 4,
    'presentoirs-et-affichage': 5,
    'decoration-numerique': 6,
    'presse-et-medias': 7,
    'signaletique-entreprise': 8,
  };
  const famillesExistantes = (await tx.all<{ id: string; slug: string; position: number }>(
    'SELECT id, slug, position FROM famille_service WHERE deleted_at IS NULL AND slug IN ($1, $2, $3, $4, $5, $6, $7)',
    ['objets-publicitaires', 'impression-papier', 'salon-et-evenementiel', 'presentoirs-et-affichage', 'decoration-numerique', 'presse-et-medias', 'signaletique-entreprise'],
  )) as Array<{ id: string; slug: string; position: number }>;
  const conformeLotPrecedent =
    famillesExistantes.length === 7 &&
    famillesExistantes.every((f) => ORDRE_LOT_PRECEDENT[f.slug] === f.position);
  if (conformeLotPrecedent) {
    for (const f of famillesExistantes) {
      const nouvelle = ORDRE_FINAL_EXISTANTES[f.slug];
      if (nouvelle && nouvelle !== f.position) {
        await tx.run('UPDATE famille_service SET position = $1, updated_at = $2 WHERE id = $3', [
          nouvelle,
          now,
          f.id,
        ]);
      }
    }
  }

  // Les 14 sous-services des nouvelles familles (identifiants fixes, image = illustration dédiée).
  const NOUVEAUX_SOUS_SERVICES: Array<{
    id: string;
    familleSlug: string;
    slug: string;
    nom: string;
    description: string;
    options: Array<{ label: string; valeurs: string[] }>;
    usages: string[];
    mediaId: string;
  }> = [
    { id: '55555555-5555-4555-8555-555555555501', familleSlug: 'conseil-en-communication', slug: 'elaboration-plan-de-communication', nom: 'Élaboration du plan de communication', description: 'Nous construisons votre plan de communication annuel : objectifs mesurables, publics cibles, messages clés, calendrier d’actions, supports nécessaires et budget prévisionnel. Un document opérationnel, prêt à déployer avec votre équipe et à ajuster au fil des mois.', options: [{ label: 'Livrables', valeurs: ['Plan de communication annuel', 'Calendrier d’actions', 'Budget prévisionnel'] }], usages: ['Institutions', 'Entreprises'], mediaId: '11111111-1111-4111-8111-111111111524' },
    { id: '55555555-5555-4555-8555-555555555502', familleSlug: 'conseil-en-communication', slug: 'elaboration-strategie-communication', nom: 'Élaboration de la stratégie de communication', description: 'Diagnostic de votre image actuelle, analyse de vos publics, positionnement et discours : nous définissons la stratégie qui porte vos ambitions, avec indicateurs de suivi et plans de réponse aux situations sensibles.', options: [{ label: 'Livrables', valeurs: ['Diagnostic et recommandations', 'Positionnement et messages clés', 'Indicateurs de suivi'] }], usages: ['Institutions', 'Entreprises', 'Personnalités'], mediaId: '11111111-1111-4111-8111-111111111525' },
    { id: '55555555-5555-4555-8555-555555555503', familleSlug: 'conseil-en-communication', slug: 'gestion-image-personnalite', nom: 'Gestion de l’image de personnalité', description: 'Dirigeants, candidates, artistes ou porteurs de projets : nous construisons et protégeons votre image publique — discours, prises de parole, présence médiatique, relations presse et coaching d’apparition publique.', options: [{ label: 'Livrables', valeurs: ['Ligne éditoriale personnelle', 'Coaching média et discours', 'Plan de relations presse'] }], usages: ['Personnalités', 'Dirigeants'], mediaId: '11111111-1111-4111-8111-111111111526' },
    { id: '55555555-5555-4555-8555-555555555504', familleSlug: 'conseil-en-communication', slug: 'gestion-image-produit-marque', nom: 'Gestion de l’image de produit et de marque', description: 'Lancement, repositionnement ou défense d’un produit : nous orchestrons l’image de votre marque — plateforme de marque, identité et packaging, campagnes de notoriété et suivi de perception auprès de vos publics.', options: [{ label: 'Livrables', valeurs: ['Plateforme de marque', 'Identité et packaging', 'Plan de campagne'] }], usages: ['Entreprises', 'PME'], mediaId: '11111111-1111-4111-8111-111111111527' },
    { id: '55555555-5555-4555-8555-555555555505', familleSlug: 'creation-contenu-audiovisuel', slug: 'capsules-video-institutionnelles', nom: 'Capsules vidéo institutionnelles', description: 'Présentez votre institution, vos services ou vos projets en 60 à 180 secondes : écriture du script, tournage, habillage graphique aux couleurs de votre marque et livraison multi-formats (TV, web, réseaux sociaux).', options: [{ label: 'Livrables', valeurs: ['Script et découpage', 'Tournage et habillage', 'Livraison multi-formats'] }], usages: ['Institutions', 'Entreprises', 'Événements'], mediaId: '11111111-1111-4111-8111-111111111528' },
    { id: '55555555-5555-4555-8555-555555555506', familleSlug: 'creation-contenu-audiovisuel', slug: 'clips-spots-publicitaires', nom: 'Clips et spots publicitaires', description: 'Spots TV, clips promotionnels et publicités digitales : direction artistique, casting, tournage et versionnage pour toucher votre audience sur tous les écrans.', options: [{ label: 'Livrables', valeurs: ['Direction artistique', 'Tournage et casting', 'Versions TV / web / réseaux'] }], usages: ['Entreprises', 'Campagnes'], mediaId: '11111111-1111-4111-8111-111111111529' },
    { id: '55555555-5555-4555-8555-555555555507', familleSlug: 'creation-contenu-audiovisuel', slug: 'couverture-audiovisuelle-evenements', nom: 'Couverture audiovisuelle d’événements', description: 'Forums, séminaires, lancements : captation multi-caméras, résumés diffusables le jour même, interviews des intervenants et captation intégrale de vos temps forts.', options: [{ label: 'Livrables', valeurs: ['Captation multi-caméras', 'Résumé J+0', 'Interviews intervenants'] }], usages: ['Événements', 'Institutions'], mediaId: '11111111-1111-4111-8111-111111111530' },
    { id: '55555555-5555-4555-8555-555555555508', familleSlug: 'creation-contenu-audiovisuel', slug: 'motion-design-et-animation', nom: 'Motion design et animation', description: 'Animations 2D, vidéos explicatives, habillages graphiques et logos animés : votre message devient clair, moderne et mémorable, sur tous vos supports.', options: [{ label: 'Livrables', valeurs: ['Animation 2D / explicateur', 'Habillage graphique', 'Logo animé'] }], usages: ['Entreprises', 'Campagnes'], mediaId: '11111111-1111-4111-8111-111111111531' },
    { id: '55555555-5555-4555-8555-555555555509', familleSlug: 'creation-contenu-audiovisuel', slug: 'photographie-professionnelle', nom: 'Photographie professionnelle', description: 'Shooting en studio ou sur site : portraits de dirigeants, photos produits, reportages d’entreprise. Retouche fine et livraison prête à publier.', options: [{ label: 'Livrables', valeurs: ['Studio ou sur site', 'Retouche fine', 'Livraison prête à publier'] }], usages: ['Entreprises', 'Personnalités', 'Événements'], mediaId: '11111111-1111-4111-8111-111111111532' },
    { id: '55555555-5555-4555-8555-555555555510', familleSlug: 'creation-contenu-audiovisuel', slug: 'montage-et-post-production', nom: 'Montage et post-production', description: 'Montage, étalonnage, mixage son, sous-titres et habillage : vos rushes deviennent des contenus aboutis, prêts à diffuser sur tous vos canaux.', options: [{ label: 'Livrables', valeurs: ['Montage et étalonnage', 'Mixage et sous-titres', 'Exports multi-formats'] }], usages: ['Entreprises', 'Institutions'], mediaId: '11111111-1111-4111-8111-111111111533' },
    { id: '55555555-5555-4555-8555-555555555511', familleSlug: 'services-digitaux', slug: 'sites-web-sur-mesure-full-stack', nom: 'Sites web sur mesure et plateformes full stack', description: 'Sites vitrines, portails et plateformes web développés sur mesure : design à votre image, espaces clients, tableaux de bord et administration complète. Hébergement, sécurité et maintenance assurés par nos équipes.', options: [{ label: 'Livrables', valeurs: ['Design sur mesure', 'Tableaux de bord', 'Hébergement et maintenance'] }], usages: ['Institutions', 'Entreprises'], mediaId: '11111111-1111-4111-8111-111111111534' },
    { id: '55555555-5555-4555-8555-555555555512', familleSlug: 'services-digitaux', slug: 'applications-mobiles', nom: 'Applications mobiles', description: 'Applications Android et iOS à votre image : parcours utilisateurs soignés, notifications, mode hors ligne et publication accompagnée sur les stores.', options: [{ label: 'Livrables', valeurs: ['Android et iOS', 'Notifications et hors ligne', 'Publication sur les stores'] }], usages: ['Institutions', 'Entreprises'], mediaId: '11111111-1111-4111-8111-111111111535' },
    { id: '55555555-5555-4555-8555-555555555513', familleSlug: 'services-digitaux', slug: 'logiciels-gestion-interne', nom: 'Logiciels de gestion interne et institutionnels', description: 'Logiciels de gestion d’entreprise, de dossiers, de personnel ou de stocks — fonctionnant en ligne ou hors ligne — avec rôles utilisateurs, traçabilité complète et rapports d’activité.', options: [{ label: 'Livrables', valeurs: ['En ligne ou hors ligne', 'Rôles et traçabilité', 'Rapports d’activité'] }], usages: ['Institutions', 'Entreprises'], mediaId: '11111111-1111-4111-8111-111111111536' },
    { id: '55555555-5555-4555-8555-555555555514', familleSlug: 'services-digitaux', slug: 'workflows-internes-automatisation', nom: 'Systèmes de workflow interne et automatisation', description: 'Dématérialisez vos circuits de validation, de signature et de reporting : nos workflows internes réduisent les délais, sécurisent les échanges et rendent chaque étape traçable.', options: [{ label: 'Livrables', valeurs: ['Circuits de validation', 'Signature électronique', 'Reporting automatisé'] }], usages: ['Institutions', 'Entreprises'], mediaId: '11111111-1111-4111-8111-111111111537' },
  ];
  for (const sub of NOUVEAUX_SOUS_SERVICES) {
    const existant = await tx.one<{ id: string }>(
      `SELECT s.id FROM sous_service s JOIN famille_service f ON f.id = s.famille_id
       WHERE s.slug = $1 AND f.slug = $2 AND s.deleted_at IS NULL`,
      [sub.slug, sub.familleSlug],
    );
    if (existant) continue;
    const familleId = await tx.one<{ id: string }>(
      'SELECT id FROM famille_service WHERE slug = $1 AND deleted_at IS NULL',
      [sub.familleSlug],
    );
    if (!familleId) continue;
    const maxRow = await tx.one<{ m: number | null }>(
      'SELECT MAX(position) AS m FROM sous_service WHERE famille_id = $1',
      [familleId.id],
    );
    await tx.run(
      `INSERT INTO sous_service (id, famille_id, slug, nom, description, options_json, usages_json, images_json, associes_json, position, publie, deleted_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 1, NULL, $11, $11)
       ON CONFLICT (id) DO NOTHING`,
      [
        sub.id,
        familleId.id,
        sub.slug,
        sub.nom,
        sub.description,
        JSON.stringify(sub.options),
        JSON.stringify(sub.usages),
        JSON.stringify([sub.mediaId]),
        '[]',
        Number(maxRow?.m ?? 0) + 1,
        now,
      ],
    );
  }

  // 4duodecies. Mise à jour des produits existants sur les bases déjà installées :
  // 1) les 7 articles vendus seuls deviennent des produits VIERGES (nom, description,
  //    image) ; 2) tout produit vendu sans grille reçoit une grille dégressive par
  //    défaut (façon Alibaba) calculée depuis son prix de base — modifiable ensuite
  //    depuis le tableau de bord ou par import CSV.
  const VIERGES_EXISTANTS: Array<{ slug: string; ancienSlug?: string; nom: string; description: string }> = [
    { slug: 'stylos-publicitaires', nom: 'Stylos vierges (sans marquage)', description: 'Stylos bicolores livrés VIERGES, sans aucun insigne : votre client les fait marquer à son image (tampographie haute précision assurée par nos ateliers). Tarif unitaire dégressif selon la quantité.' },
    { slug: 'mugs-tasses-personnalises', nom: 'Mugs et tasses vierges', description: 'Mugs céramique A livrés VIERGES, sans marquage : prêts à recevoir votre logo (marquage four haute tenue réalisé sur commande). Emballage individuel possible pour vos coffrets.' },
    { slug: 't-shirts-polos-personnalises', nom: 'T-shirts et polos vierges', description: 'T-shirts coton lourd et polos piqué premium livrés VIERGES, sans insigne ni motif : idéals pour votre propre branding (broderie ou flocage bicolore sur demande). Tailles S à XXL.' },
    { slug: 'casquettes-vierges', ancienSlug: 'casquettes-brodees', nom: 'Casquettes vierges (sans badge)', description: 'Casquettes twill peigné livrées VIERGES, sans insigne : votre client les fait broder à son image (broderie 6 fils réalisée par nos ateliers). Fermeture réglable, tailles universelles.' },
    { slug: 'sacs-tote-bags', nom: 'Sacs tote bags vierges', description: 'Tote bags en toile de coton épaisse ou non-tissé économique, livrés VIERGES sans impression : vos clients y font imprimer leur marque (impression une ou quatre couleurs sur demande).' },
    { slug: 'cles-usb-personnalisees', nom: 'Clés USB vierges', description: 'Clés USB livrées VIERGES, sans gravure : boîtier métal brossé ou carte ultra-plate, 8 à 64 Go. Gravure du logo et pré-chargement de fichiers réalisés sur commande.' },
    { slug: 'carnets-personnalises', nom: 'Carnets vierges', description: 'Carnets à couverture rigide ou spirale livrés VIERGES, sans marquage : papier 80 g règlée, prêts à recevoir la personnalisation de votre client (couverture et tranche sur demande).' },
  ];
  for (const v of VIERGES_EXISTANTS) {
    await tx.run(
      `UPDATE produit SET vierge = 1, nom = $1, description = $2, updated_at = $3
       WHERE (slug = $4 OR slug = $5) AND vente_active = 1 AND location_active = 0`,
      [v.nom, v.description, now, v.slug, v.ancienSlug ?? v.slug],
    );
    if (v.ancienSlug) {
      await tx.run(
        'UPDATE produit SET slug = $1, updated_at = $2 WHERE slug = $3',
        [v.slug, now, v.ancienSlug],
      );
    }
  }
  // Grilles dégressives par défaut (façon Alibaba) : calculées en JS depuis le prix de
  // base, appliquées un produit à la fois — uniquement si aucune grille n'existe encore
  // (une grille posée via le tableau de bord ou l'import CSV n'est jamais écrasée).
  const grillesSansGrille = (await tx.all<{ id: string; slug: string; prix: string | number | null }>(
    `SELECT id, slug, prix_achat_gnf AS prix FROM produit
     WHERE vente_active = 1 AND prix_achat_gnf IS NOT NULL AND tarifs_json IS NULL AND deleted_at IS NULL`,
  )) as Array<{ id: string; slug: string; prix: string | number | null }>;
  for (const produitSansGrille of grillesSansGrille) {
    const base = Number(produitSansGrille.prix);
    if (!Number.isFinite(base) || base <= 0) continue;
    const arrondi = (x: number) => Math.max(1000, Math.round(x / 1000) * 1000);
    const grille = [
      { min: 1, max: 9, prix: base },
      { min: 10, max: 49, prix: arrondi(base * 0.92) },
      { min: 50, max: null, prix: arrondi(base * 0.85) },
    ];
    await tx.run(
      'UPDATE produit SET tarifs_json = $1, updated_at = $2 WHERE id = $3::uuid',
      [JSON.stringify(grille), now, produitSansGrille.id],
    );
    console.log(`[seed] grille dégressive appliquée : ${produitSansGrille.slug}`);
  }

  // 4tredecies. Permutation des héros Accueil ↔ À propos : le titre « Pour une
  // communication bien orchestrée » reste à l'accueil (avec la petite ligne
  // d'expérience) ; À propos devient sobre (« À propos de CONCAM »). Idempotent :
  // seules les valeurs encore égales aux anciennes sont remplacées.
  {
    const propos = (await tx.one<{ hero_titre: string }>(
      "SELECT hero_titre FROM page WHERE slug = 'a-propos'",
    )) as { hero_titre: string } | undefined;
    if (propos && propos.hero_titre === 'Pour une communication bien orchestrée') {
      await tx.run(
        "UPDATE page SET hero_titre = 'À propos de CONCAM', hero_sous_titre = '', updated_at = $1 WHERE slug = 'a-propos' AND hero_titre = $2",
        [now, propos.hero_titre],
      );
    }
    const accueil = (await tx.one<{ contenu_json: string }>(
      "SELECT contenu_json FROM page WHERE slug = 'accueil'",
    )) as { contenu_json: string } | undefined;
    if (accueil) {
      let contenuAccueil: Record<string, unknown> = {};
      try {
        contenuAccueil = JSON.parse(accueil.contenu_json || '{}');
      } catch {
        contenuAccueil = {};
      }
      if (!contenuAccueil.hero_petite_ligne) {
        contenuAccueil.hero_petite_ligne =
          'Plus de 14 années d’expérience créative, d’impression et d’édition à Conakry';
        await tx.run('UPDATE page SET contenu_json = $1, updated_at = $2 WHERE slug = $3', [
          JSON.stringify(contenuAccueil),
          now,
          'accueil',
        ]);
      }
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
  const boutiqueExists = await tx.one('SELECT cle FROM parametre_site WHERE cle = $1', ['boutique_config']);
  if (!boutiqueExists) {
    await tx.run('INSERT INTO parametre_site (cle, valeur_json, updated_at) VALUES ($1, $2, $3)', [
      'boutique_config',
      JSON.stringify(DEFAULT_BOUTIQUE_CONFIG),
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
