import type { LucideIcon } from 'lucide-react';
import {
  Clapperboard,
  Compass,
  Gift,
  Mic,
  Newspaper,
  Printer,
  Signpost,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react';

/**
 * Couleurs et pictogrammes des familles de services — dérivés de la mosaïque
 * officielle CONCAM (flanc droit du héros de l'accueil) : crème, orange,
 * rouge, bleus, rose, or et turquoise. Chaque famille reçoit une paire
 * « pastel / saturé » qui colore sa carte, et une icône de gaieté qui
 * accompagne chaque mention du service (façon Mandarine).
 */
export interface StyleFamille {
  /** Couleur vive : titres, bordures actives, badge de l'icône. */
  couleur: string;
  /** Nuance foncée pour les survols. */
  couleurFoncee: string;
  /** Fond pastel du corps de carte. */
  pastel: string;
  /** Icône de gaieté associée à la famille. */
  icone: LucideIcon;
}

const STYLE_FAMILLES: Record<string, StyleFamille> = {
  'conseil-en-communication': {
    couleur: '#0E5E8E',
    couleurFoncee: '#0A4569',
    pastel: '#DCEBF2',
    icone: Compass,
  },
  'objets-publicitaires': {
    couleur: '#E87200',
    couleurFoncee: '#B55800',
    pastel: '#FDEBD7',
    icone: Gift,
  },
  'impression-papier': {
    couleur: '#C42E2E',
    couleurFoncee: '#962121',
    pastel: '#FBE2E2',
    icone: Printer,
  },
  'salon-et-evenementiel': {
    couleur: '#1878C0',
    couleurFoncee: '#0F5B91',
    pastel: '#DCEBF8',
    icone: Mic,
  },
  'presentoirs-et-affichage': {
    couleur: '#A86408',
    couleurFoncee: '#7D4A06',
    pastel: '#F6E9CF',
    icone: Store,
  },
  'decoration-numerique': {
    couleur: '#D0336B',
    couleurFoncee: '#9E2450',
    pastel: '#FADEE9',
    icone: Sparkles,
  },
  'presse-et-medias': {
    couleur: '#0B7468',
    couleurFoncee: '#07544B',
    pastel: '#D9EFEA',
    icone: Newspaper,
  },
  'signaletique-entreprise': {
    couleur: '#14416E',
    couleurFoncee: '#0D2E4E',
    pastel: '#E0E8F3',
    icone: Signpost,
  },
  'creation-contenu-audiovisuel': {
    couleur: '#7A3D8F',
    couleurFoncee: '#5C2D6E',
    pastel: '#EADFF1',
    icone: Clapperboard,
  },
  'services-digitaux': {
    couleur: '#0887B8',
    couleurFoncee: '#06658A',
    pastel: '#DBEFF7',
    icone: Smartphone,
  },
};

const STYLE_REPLI: StyleFamille = {
  couleur: '#B01E23',
  couleurFoncee: '#7A1A1E',
  pastel: '#FBE9EA',
  icone: Sparkles,
};

/** Style visuel d'une famille (repli rouge CONCAM pour un slug inconnu). */
export function styleFamille(slug: string): StyleFamille {
  return STYLE_FAMILLES[slug] ?? STYLE_REPLI;
}

/** Coupe un nom de famille en deux lignes équilibrées (« Objets » / « publicitaires »). */
export function nomDeuxLignes(nom: string): [string, string] {
  const mots = nom.split(/\s+/);
  if (mots.length === 1) return [mots[0], ''];
  let coupe = 1;
  let ecartMin = Number.POSITIVE_INFINITY;
  for (let i = 1; i < mots.length; i++) {
    const ligne1 = mots.slice(0, i).join(' ');
    const ligne2 = mots.slice(i).join(' ');
    const ecart = Math.abs(ligne1.length - ligne2.length);
    if (ecart < ecartMin) {
      ecartMin = ecart;
      coupe = i;
    }
  }
  return [mots.slice(0, coupe).join(' '), mots.slice(coupe).join(' ')];
}
