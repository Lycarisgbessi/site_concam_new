import { useEffect, useState } from 'react';

/**
 * Couvertures réelles du magazine « Réussite » (extraites des PDF d'édition de
 * l'agence — page 1 de chaque numéro). Affichées en rotation continue.
 */
const COUVERTURES: Array<{ src: string; numero: string; periode: string }> = [
  { src: '/src/assets/photos/reussite-couverture-n10.jpg', numero: 'N° 010', periode: 'Avril 2021' },
  { src: '/src/assets/photos/reussite-couverture-n8.jpg', numero: 'N° 008', periode: 'Mars 2020' },
  { src: '/src/assets/photos/reussite-couverture-n5.jpg', numero: 'N° 005', periode: '2018' },
  { src: '/src/assets/photos/reussite-couverture-n4.jpg', numero: 'N° 004', periode: '2017' },
  { src: '/src/assets/photos/reussite-couverture-n2.jpg', numero: 'N° 001', periode: 'Octobre 2016' },
];

export const REUSSITE_SITE_URL = 'https://reussitemagazine.info/';

/**
 * Carrousel tournant des couvertures du Magazine Réussite : une nouvelle
 * couverture toutes les 3 secondes, fondu + léger zoom (transform/opacity
 * uniquement). Chaque couverture est cliquable et renvoie vers le site
 * officiel du magazine. La rotation se suspend au survol pour permettre le clic.
 */
export function MagazineCoversCarousel({
  intervalMs = 3000,
  className = '',
}: {
  intervalMs?: number;
  className?: string;
}) {
  const [actif, setActif] = useState(0);
  const [suspendu, setSuspendu] = useState(false);

  useEffect(() => {
    if (suspendu || COUVERTURES.length <= 1) return;
    const timer = window.setInterval(() => {
      setActif((prev) => (prev + 1) % COUVERTURES.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [suspendu, intervalMs]);

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setSuspendu(true)}
      onMouseLeave={() => setSuspendu(false)}
    >
      <a
        href={REUSSITE_SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visiter le site officiel du Magazine Réussite (nouvelle fenêtre)"
        className="group relative block w-full max-w-[300px] mx-auto aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-black/15 bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white cursor-pointer"
      >
        {COUVERTURES.map((cov, idx) => (
          <img
            key={cov.src}
            src={cov.src}
            alt={`Couverture du Magazine Réussite ${cov.numero} — ${cov.periode}`}
            loading={idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover object-top transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              idx === actif ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.045]'
            }`}
          />
        ))}

        {/* Voile de bas de couverture + rappel du numéro */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <span className="rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#1A1A1A] tabular-nums">
            {COUVERTURES[actif]?.numero}
          </span>
          <span className="rounded bg-[#B01E23] px-2 py-0.5 text-[10px] font-bold text-white">
            reussitemagazine.info
          </span>
        </div>
      </a>

      {/* Points de progression — cliquables pour afficher une couverture */}
      <div className="mt-4 flex items-center justify-center gap-1.5">
        {COUVERTURES.map((cov, idx) => (
          <button
            key={cov.src}
            type="button"
            onClick={() => setActif(idx)}
            aria-label={`Afficher la couverture ${cov.numero}`}
            aria-current={idx === actif}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === actif ? 'w-6 bg-[#B01E23]' : 'w-1.5 bg-black/20 hover:bg-black/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
