import dotenv from 'dotenv';
import { Pool, types } from 'pg';
import type { QueryResult } from 'pg';

// Le pool est créé au chargement du module, avant que le corps de server.ts ne s'exécute :
// le .env doit donc être lu ici, et pas seulement là-bas.
dotenv.config({ quiet: true });

// Identifiants de types PostgreSQL dont on veut le texte brut, pour garder le même contrat
// que la base SQLite d'origine (JSON en texte, horodatages ISO, nombres entiers).
const OID = { INT8: 20, JSON: 114, JSONB: 3802, TIMESTAMP: 1114, TIMESTAMPTZ: 1184 } as const;

types.setTypeParser(OID.INT8, (value: string) => Number(value));
types.setTypeParser(OID.JSON, (value: string) => value);
types.setTypeParser(OID.JSONB, (value: string) => value);
types.setTypeParser(OID.TIMESTAMP, (value: string) => toIso(value));
types.setTypeParser(OID.TIMESTAMPTZ, (value: string) => toIso(value));

// Format texte PostgreSQL : « 2026-12-06 10:00:00.123456+00 » -> « 2026-12-06T10:00:00.123Z ».
// Le fuseau « +00 » doit devenir « Z » : tel quel, JavaScript refuse de le lire comme une date.
function toIso(value: string): string {
  return value.replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1').replace(/\+00$/, 'Z');
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || '',
  // Petit pool : sur Neon (serverless), peu de connexions durables valent mieux que beaucoup.
  max: Number(process.env.PG_POOL_MAX || 5),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 12_000,
});

pool.on('error', (err) => {
  console.error('[db] connexion PostgreSQL perdue :', err.message);
});

interface QueryRunner {
  query(text: string, params?: unknown[]): Promise<QueryResult>;
}

/**
 * Accès aux données. PostgreSQL impose des appels asynchrones : chaque méthode renvoie une
 * promesse et se place derrière un `await`. `one` renvoie la première ligne ou `undefined`.
 * Le pool et une connexion de transaction exposent la même méthode `query` : ce jeu d'accès
 * sert donc pour les deux.
 */
function createDataAccess(runner: QueryRunner) {
  return {
    async one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | undefined> {
      const res = await runner.query(text, params);
      return res.rows[0] as T | undefined;
    },
    async all<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
      const res = await runner.query(text, params);
      return res.rows as T[];
    },
    run(text: string, params: unknown[] = []): Promise<QueryResult> {
      return runner.query(text, params);
    },
  };
}

export type Db = ReturnType<typeof createDataAccess>;

// Une connexion qui n'a pas pu être ouverte n'a exécuté aucune requête : recommencer est sans
// risque, alors qu'un incident passager du réseau ou du pooler donnerait sinon une erreur 500.
function isConnectFailure(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code;
  return code === 'ECONNREFUSED' || code === 'ENOTFOUND' || (err instanceof Error && /connection timeout/.test(err.message));
}

async function openingConnection<T>(open: () => Promise<T>): Promise<T> {
  try {
    return await open();
  } catch (err) {
    if (!isConnectFailure(err)) throw err;
    return open();
  }
}

export const db: Db = createDataAccess({
  async query(text: string, params: unknown[] = []) {
    // Vérification différée : une variable manquante donne une erreur lisible par requête
    // au lieu d'un plantage au chargement du module.
    if (!process.env.DATABASE_URL) {
      throw new Error("La variable d'environnement DATABASE_URL n'est pas définie.");
    }
    return openingConnection(() => pool.query(text, params));
  },
});

/**
 * Exécute `fn` dans une transaction sur une connexion dédiée : soit tout est validé, soit rien.
 * `lockKey` (facultatif) prend un verrou consultatif PostgreSQL jusqu'à la fin de la transaction.
 */
export async function withTransaction<T>(fn: (tx: Db) => Promise<T>, lockKey?: number): Promise<T> {
  const client = await openingConnection(() => pool.connect());
  try {
    await client.query('BEGIN');
    if (lockKey !== undefined) {
      await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [lockKey]);
    }
    const result = await fn(createDataAccess(client));
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

// Même contenu que migrations/001_initial_neon_postgres.sql, embarqué ici pour que le déploiement
// serverless n'ait pas à lire de fichier au démarrage. Les indicateurs publie / actif / used sont
// des entiers 0 ou 1, comme dans le reste de l'application.
const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nom TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'editeur')),
  actif INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  nom_fichier TEXT NOT NULL,
  texte_alternatif TEXT NOT NULL,
  largeur INTEGER,
  hauteur INTEGER,
  poids INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS famille_service (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  pole TEXT NOT NULL CHECK (pole IN ('Création et Design', 'Marquage et Impression')),
  position INTEGER NOT NULL DEFAULT 0,
  resume TEXT NOT NULL,
  description_longue TEXT NOT NULL,
  media_couverture_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS sous_service (
  id UUID PRIMARY KEY,
  famille_id UUID NOT NULL REFERENCES famille_service(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  nom TEXT NOT NULL,
  description TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  usages_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  images_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  associes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  position INTEGER NOT NULL DEFAULT 0,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  UNIQUE (famille_id, slug)
);

CREATE TABLE IF NOT EXISTS album_galerie (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  famille_id UUID REFERENCES famille_service(id) ON DELETE SET NULL,
  position INTEGER NOT NULL DEFAULT 0,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS item_galerie (
  id UUID PRIMARY KEY,
  album_id UUID REFERENCES album_galerie(id) ON DELETE SET NULL,
  famille_id UUID REFERENCES famille_service(id) ON DELETE SET NULL,
  media_id UUID NOT NULL REFERENCES media(id) ON DELETE RESTRICT,
  titre TEXT NOT NULL,
  legende TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS message_contact (
  id UUID PRIMARY KEY,
  nom TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  courriel TEXT NOT NULL,
  telephone TEXT NOT NULL,
  famille_service TEXT NOT NULL,
  sujet TEXT NOT NULL,
  corps TEXT NOT NULL,
  piece_jointe_url TEXT,
  piece_jointe_nom TEXT,
  statut TEXT NOT NULL DEFAULT 'nouveau' CHECK (statut IN ('nouveau', 'lu', 'traite', 'archive')),
  notes_internes TEXT NOT NULL DEFAULT '',
  email_notif_statut TEXT NOT NULL DEFAULT 'journalise',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS page (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  titre TEXT NOT NULL,
  hero_titre TEXT NOT NULL,
  hero_sous_titre TEXT NOT NULL,
  contenu_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  media_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  publie INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS parametre_site (
  cle TEXT PRIMARY KEY,
  valeur_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_audit (
  id UUID PRIMARY KEY,
  utilisateur_id UUID REFERENCES users(id) ON DELETE SET NULL,
  utilisateur_nom TEXT NOT NULL,
  action TEXT NOT NULL,
  entite TEXT NOT NULL,
  entite_id TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS upload_file (
  name TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  taille INTEGER NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS produit (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  famille_slug TEXT NOT NULL DEFAULT '',
  media_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  prix_achat_gnf BIGINT,
  prix_location_jour_gnf BIGINT,
  tarifs_json JSONB,
  vente_active INTEGER NOT NULL DEFAULT 1,
  location_active INTEGER NOT NULL DEFAULT 0,
  vierge INTEGER NOT NULL DEFAULT 0,
  disponible INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS commande (
  id UUID PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('achat', 'location')),
  produit_id UUID REFERENCES produit(id) ON DELETE SET NULL,
  produit_nom TEXT NOT NULL,
  quantite INTEGER NOT NULL DEFAULT 1,
  jours INTEGER,
  prix_unitaire_gnf BIGINT NOT NULL,
  sous_total_gnf BIGINT NOT NULL,
  zone_livraison TEXT NOT NULL,
  frais_livraison_gnf BIGINT NOT NULL DEFAULT 0,
  adresse_livraison TEXT NOT NULL,
  nom_client TEXT NOT NULL,
  telephone TEXT NOT NULL,
  courriel TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'confirmee', 'livree', 'annulee')),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_message_contact_created ON message_contact (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_audit_created ON journal_audit (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_item_galerie_publie ON item_galerie (deleted_at, publie);
CREATE INDEX IF NOT EXISTS idx_sous_service_famille ON sous_service (famille_id);
CREATE INDEX IF NOT EXISTS idx_produit_publie ON produit (deleted_at, publie, position);
CREATE INDEX IF NOT EXISTS idx_commande_created ON commande (created_at DESC);
CREATE TABLE IF NOT EXISTS statistique_visite (
  id UUID PRIMARY KEY,
  chemin TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  session_id TEXT NOT NULL DEFAULT '',
  appareil TEXT NOT NULL DEFAULT 'ordinateur' CHECK (appareil IN ('mobile', 'tablette', 'ordinateur')),
  created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_statistique_visite_created ON statistique_visite (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_statistique_visite_chemin ON statistique_visite (chemin);

CREATE TABLE IF NOT EXISTS commande_service (
  id UUID PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  famille_slug TEXT NOT NULL,
  famille_nom TEXT NOT NULL DEFAULT '',
  service_slug TEXT NOT NULL,
  service_nom TEXT NOT NULL,
  quantite INTEGER,
  options_json JSONB,
  details TEXT NOT NULL,
  delai_souhaite TEXT NOT NULL DEFAULT '',
  budget_indicatif TEXT NOT NULL DEFAULT '',
  nom_client TEXT NOT NULL,
  telephone TEXT NOT NULL,
  courriel TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'confirmee', 'en_cours', 'livree', 'annulee')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_commande_service_created ON commande_service (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_commande_service_statut ON commande_service (statut, deleted_at);


`;

/**
 * Tables ajoutées après le déploiement initial (boutique). CREATE TABLE IF NOT EXISTS
 * est idempotent : ce lot est exécuté à chaque démarrage, y compris sur les bases déjà
 * provisionnées que la garde de SCHEMA_SQL ne recrée pas.
 */
export const SHOP_SCHEMA_SQL = `
ALTER TABLE produit ADD COLUMN IF NOT EXISTS tarifs_json JSONB;
ALTER TABLE produit ADD COLUMN IF NOT EXISTS vierge INTEGER NOT NULL DEFAULT 0;
ALTER TABLE produit ADD COLUMN IF NOT EXISTS disponible INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS produit (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nom TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  famille_slug TEXT NOT NULL DEFAULT '',
  media_id UUID REFERENCES media(id) ON DELETE RESTRICT,
  prix_achat_gnf BIGINT,
  prix_location_jour_gnf BIGINT,
  tarifs_json JSONB,
  vente_active INTEGER NOT NULL DEFAULT 1,
  location_active INTEGER NOT NULL DEFAULT 0,
  vierge INTEGER NOT NULL DEFAULT 0,
  disponible INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 0,
  publie INTEGER NOT NULL DEFAULT 1,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS commande (
  id UUID PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('achat', 'location')),
  produit_id UUID REFERENCES produit(id) ON DELETE SET NULL,
  produit_nom TEXT NOT NULL,
  quantite INTEGER NOT NULL DEFAULT 1,
  jours INTEGER,
  prix_unitaire_gnf BIGINT NOT NULL,
  sous_total_gnf BIGINT NOT NULL,
  zone_livraison TEXT NOT NULL,
  frais_livraison_gnf BIGINT NOT NULL DEFAULT 0,
  adresse_livraison TEXT NOT NULL,
  nom_client TEXT NOT NULL,
  telephone TEXT NOT NULL,
  courriel TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'confirmee', 'livree', 'annulee')),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_produit_publie ON produit (deleted_at, publie, position);
CREATE INDEX IF NOT EXISTS idx_commande_created ON commande (created_at DESC);
CREATE TABLE IF NOT EXISTS statistique_visite (
  id UUID PRIMARY KEY,
  chemin TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  session_id TEXT NOT NULL DEFAULT '',
  appareil TEXT NOT NULL DEFAULT 'ordinateur' CHECK (appareil IN ('mobile', 'tablette', 'ordinateur')),
  created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_statistique_visite_created ON statistique_visite (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_statistique_visite_chemin ON statistique_visite (chemin);

CREATE TABLE IF NOT EXISTS commande_service (
  id UUID PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  famille_slug TEXT NOT NULL,
  famille_nom TEXT NOT NULL DEFAULT '',
  service_slug TEXT NOT NULL,
  service_nom TEXT NOT NULL,
  quantite INTEGER,
  options_json JSONB,
  details TEXT NOT NULL,
  delai_souhaite TEXT NOT NULL DEFAULT '',
  budget_indicatif TEXT NOT NULL DEFAULT '',
  nom_client TEXT NOT NULL,
  telephone TEXT NOT NULL,
  courriel TEXT NOT NULL,
  organisation TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'confirmee', 'en_cours', 'livree', 'annulee')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_commande_service_created ON commande_service (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_commande_service_statut ON commande_service (statut, deleted_at);


`;

// Verrou partagé par la création du schéma et l'installation des données de démonstration :
// deux instances qui démarrent en même temps ne peuvent pas se croiser sur la base.
export const BOOT_LOCK_KEY = 72461093;

/**
 * Crée les tables si elles n'existent pas. Idempotent : un simple contrôle suffit au démarrage
 * de chaque instance, la création complète ne tourne qu'une fois. Le lot boutique s'exécute
 * à chaque démarrage pour couvrir les bases installées avant son introduction.
 */
export async function initSchema(): Promise<void> {
  const state = await db.one<{ present: boolean }>(`SELECT to_regclass('upload_file') IS NOT NULL AS present`);
  if (!state?.present) {
    await withTransaction((tx) => tx.run(SCHEMA_SQL), BOOT_LOCK_KEY);
  }
  await withTransaction((tx) => tx.run(SHOP_SCHEMA_SQL), BOOT_LOCK_KEY);
}

export function nowIso(): string {
  return new Date().toISOString();
}
