import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export function ConcamLogo({
  variant = 'default',
  className = '',
}: {
  variant?: 'default' | 'inverse';
  className?: string;
}) {
  const textColor = variant === 'inverse' ? 'text-white' : 'text-[#1A1A1A]';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {/* Ampoule en éclats : image officielle EXTRAITE du fichier fourni par l'agence
          (fond transparent, aucune reproduction) */}
      <img
        src="/src/assets/brand/concam-ampoule-web.png"
        alt=""
        aria-hidden="true"
        className={`h-8 w-auto shrink-0 ${
          variant === 'default' ? 'drop-shadow-[0_0_0.6px_rgba(26,26,26,0.4)]' : ''
        }`}
      />
      <span
        className={`font-display text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap ${textColor}`}
      >
        CONCAM
      </span>
    </span>
  );
}

/** Motifs géométriques officiels CONCAM (extraction fidèle du bandeau) — décor de coin */
export function MotifsCorner({ className = '' }: { className?: string }) {
  return (
    <img
      src="/src/assets/brand/concam-motifs-web.png"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}

/** Motifs géométriques officiels CONCAM — version basse du motif (extraction fidèle) */
export function MotifsCornerBas({ className = '' }: { className?: string }) {
  return (
    <img
      src="/src/assets/brand/concam-motifs-bas-web.png"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}

/** Filigrane Ampoule géométrique à 3-6% d'opacité (§3.2) */
export function AmpouleWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <polygon points="120,16 62,102 120,84" fill="#B01E23" fillOpacity="0.06" />
      <polygon points="120,16 178,102 120,84" fill="#7A1A1E" fillOpacity="0.05" />
      <polygon points="62,102 90,164 120,84" fill="#B01E23" fillOpacity="0.05" />
      <polygon points="178,102 150,164 120,84" fill="#B01E23" fillOpacity="0.04" />
      <polygon points="90,164 150,164 120,118" fill="#7A1A1E" fillOpacity="0.06" />
      <polygon points="36,64 56,52 50,74" fill="#B01E23" fillOpacity="0.06" />
      <polygon points="204,64 184,52 190,74" fill="#B01E23" fillOpacity="0.06" />
      <rect x="94" y="176" width="52" height="12" rx="6" fill="#B01E23" fillOpacity="0.05" />
      <rect x="104" y="196" width="32" height="10" rx="5" fill="#7A1A1E" fillOpacity="0.05" />
    </svg>
  );
}

/** Nuée de triangles décorative (§3.2) */
export function TriangleSwarm({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <polygon points="24,18 54,10 38,42" fill="#B01E23" fillOpacity="0.16" />
      <polygon points="74,26 102,42 70,58" fill="#B01E23" fillOpacity="0.1" />
      <polygon points="128,12 162,24 136,48" fill="#7A1A1E" fillOpacity="0.14" />
      <polygon points="48,74 84,84 56,112" fill="#B01E23" fillOpacity="0.12" />
      <polygon points="116,74 154,90 122,124" fill="#B01E23" fillOpacity="0.08" />
    </svg>
  );
}

/** Grille de points régulière (§3.2) */
export function DotGridTexture({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        backgroundImage: 'radial-gradient(rgba(176, 30, 35, 0.16) 1.5px, transparent 1.5px)',
        backgroundSize: '18px 18px',
      }}
    />
  );
}

/** Image résiliente conforme au Zero-Broken-Image Policy */
export function ResilientImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-[#F4F3F3] text-[#1A1A1A]/70 overflow-hidden ${className}`}
      >
        <AmpouleWatermark className="w-28 h-28" />
        <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
          <ImageOff className="w-6 h-6 text-[#B01E23]" strokeWidth={1.5} />
          <span className="text-xs font-medium max-w-[22ch] line-clamp-2">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
