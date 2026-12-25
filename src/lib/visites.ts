import { apiFetch } from './api';

/**
 * Suivi anonyme et léger des visites : une session par onglet (sessionStorage),
 * un enregistrement par navigation. Fire-and-forget avec keepalive : jamais
 * bloquant pour le visiteur, jamais réveillant pour l'onglet fermé.
 */

const CLE_SESSION = 'concam-visite-session';

function sessionId(): string {
  try {
    const existant = sessionStorage.getItem(CLE_SESSION);
    if (existant) return existant;
    const nouveau =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    sessionStorage.setItem(CLE_SESSION, nouveau);
    return nouveau;
  } catch {
    return 'anonyme';
  }
}

function detecterAppareil(): 'mobile' | 'tablette' | 'ordinateur' {
  if (typeof navigator === 'undefined') return 'ordinateur';
  const ua = navigator.userAgent;
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    return 'tablette';
  }
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) {
    return 'mobile';
  }
  return 'ordinateur';
}

/** Enregistre une page vue (appelé à chaque navigation client-side, hors /admin). */
export function suivreVisite(chemin: string): void {
  if (typeof window === 'undefined') return;
  if (!chemin.startsWith('/') || chemin.startsWith('/admin')) return;
  try {
    apiFetch('/api/statistiques', {
      method: 'POST',
      body: JSON.stringify({
        chemin,
        referrer: document.referrer || '',
        sessionId: sessionId(),
        appareil: detecterAppareil(),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // silencieux : les statistiques ne doivent jamais perturber la navigation
  }
}
