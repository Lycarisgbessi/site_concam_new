-- Migration 001 : schéma PostgreSQL Neon — Agence CONCAM (Tableau 10 du Cahier des Charges).
--
-- Contenu strictement identique à la constante SCHEMA_SQL de server/db.ts : l’application crée
-- ce schéma elle-même au premier démarrage, ce fichier ne sert qu’à le créer à la main.
-- Toute modification doit être reportée aux deux endroits. Les identifiants sont générés par
-- l’application et les indicateurs publie / actif / used sont des entiers 0 ou 1.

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

CREATE INDEX IF NOT EXISTS idx_message_contact_created ON message_contact (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_audit_created ON journal_audit (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_item_galerie_publie ON item_galerie (deleted_at, publie);
CREATE INDEX IF NOT EXISTS idx_sous_service_famille ON sous_service (famille_id);


-- ---------------------------------------------------------------
-- Boutique (ajout 2026-12) : produits en vente/location + commandes
-- ---------------------------------------------------------------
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

ALTER TABLE produit ADD COLUMN IF NOT EXISTS tarifs_json JSONB;
ALTER TABLE produit ADD COLUMN IF NOT EXISTS vierge INTEGER NOT NULL DEFAULT 0;
ALTER TABLE produit ADD COLUMN IF NOT EXISTS disponible INTEGER NOT NULL DEFAULT 1;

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
