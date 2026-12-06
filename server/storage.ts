import path from 'node:path';
import crypto from 'node:crypto';
import { db, nowIso } from './db.js';

// Nom de fichier accepté : UUID généré par le serveur + extension nettoyée.
const UPLOAD_NAME_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9.]{1,24}$/;

export function makeUploadName(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
  return `${crypto.randomUUID()}${ext}`;
}

export function isUploadName(name: string): boolean {
  return UPLOAD_NAME_RE.test(name);
}

export interface StoredUpload {
  mime: string;
  data: Buffer;
}

// Les fichiers téléversés vivent dans PostgreSQL (table upload_file) : ils survivent ainsi aux
// redéploiements et au système de fichiers éphémère de l'hébergement serverless.
export async function saveUpload(name: string, mime: string, data: Buffer): Promise<void> {
  await db.run(`INSERT INTO upload_file (name, mime, taille, data, created_at) VALUES ($1, $2, $3, $4, $5)`, [
    name,
    mime,
    data.length,
    data,
    nowIso(),
  ]);
}

export async function readUpload(name: string): Promise<StoredUpload | undefined> {
  return db.one<StoredUpload>(`SELECT mime, data FROM upload_file WHERE name = $1`, [name]);
}

export async function deleteUpload(name: string): Promise<void> {
  await db.run(`DELETE FROM upload_file WHERE name = $1`, [name]);
}
