import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMotionAllowed } from './MotionPrimitives';

/**
 * Carrousel fluide à défilement natif (scroll-snap) : le défilement est celui du navigateur,
 * avec inertie tactile et accroches — aucune boucle JavaScript pendant le geste.
 * Flèches, points, glisser à la souris, clavier, lecture automatique (en pause au survol,
 * hors champ et onglet caché). Tout est accessible au clavier.
 */
export function Carousel({
  children,
  label,
  slideClassName = '',
  autoplayMs,
  className = '',
  ariaLabelPrev = 'Élément précédent',
  ariaLabelNext = 'Élément suivant',
}: {
  children: ReactNode;
  label: string;
  /** Largeur de chaque diapositive, utilitaires Tailwind responsives (calc(…% - …px) conseillé) */
  slideClassName?: string;
  autoplayMs?: number;
  className?: string;
  ariaLabelPrev?: string;
  ariaLabelNext?: string;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const motionAllowed = useMotionAllowed();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const drag = useRef({ down: false, moved: false, startX: 0, startScroll: 0 });
  const rafRef = useRef(0);

  const slides = Children.toArray(children);
  const slideCount = slides.length;

  // Index actif : la diapositive dont le bord est le plus proche du bord gauche du viewport.
  const measureActive = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < vp.children.length; i++) {
      const child = vp.children[i] as HTMLElement;
      const dist = Math.abs(child.offsetLeft - vp.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setActive(best);
  }, []);

  const onScroll = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(measureActive);
  }, [measureActive]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const goTo = useCallback(
    (idx: number, smooth = true) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const clamped = ((idx % slideCount) + slideCount) % slideCount;
      const child = vp.children[clamped] as HTMLElement | undefined;
      if (!child) return;
      vp.scrollTo({ left: child.offsetLeft, behavior: smooth && motionAllowed ? 'smooth' : 'auto' });
    },
    [motionAllowed, slideCount],
  );

  // Le carrousel hors champ ne tourne plus tout seul.
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.25 },
    );
    observer.observe(vp);
    return () => observer.disconnect();
  }, []);

  // Lecture automatique discrète : pause au survol, au focus, hors champ, onglet caché.
  useEffect(() => {
    if (!autoplayMs || !motionAllowed || paused || !inView || document.hidden || slideCount <= 1) return;
    const timer = window.setInterval(() => {
      const vp = viewportRef.current;
      if (!vp) return;
      const atEnd = (vp.children[slideCount - 1] as HTMLElement | undefined) !== undefined && active >= slideCount - 1;
      goTo(atEnd ? 0 : active + 1);
    }, autoplayMs);
    return () => window.clearInterval(timer);
  }, [autoplayMs, motionAllowed, paused, inView, active, slideCount, goTo]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Glisser à la souris : le tactile et le pavé gèrent déjà le défilement nativement.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const vp = viewportRef.current;
    if (!vp) return;
    drag.current = { down: true, moved: false, startX: e.clientX, startScroll: vp.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!drag.current.down || !vp) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    vp.scrollLeft = drag.current.startScroll - dx;
  };
  const endDrag = () => {
    const vp = viewportRef.current;
    if (!drag.current.down || !vp) return;
    drag.current.down = false;
    if (drag.current.moved) {
      // Repositionne sur l'accroche la plus proche après un geste.
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < vp.children.length; i++) {
        const child = vp.children[i] as HTMLElement;
        const dist = Math.abs(child.offsetLeft - vp.scrollLeft);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      goTo(best);
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    // Un glisser n'est pas un clic : on ne déclenche pas le lien sous le pointeur.
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div
      className={`relative ${className}`}
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={viewportRef}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goTo(active - 1);
          }
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            goTo(active + 1);
          }
        }}
        tabIndex={0}
        aria-live="polite"
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth scrollbar-hide cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B01E23] rounded-lg"
      >
        {slides.map((slide, idx) => (
          <div
            key={idx}
            aria-roledescription="diapositive"
            aria-label={`${idx + 1} sur ${slideCount}`}
            className={`snap-start shrink-0 ${slideClassName}`}
          >
            {slide}
          </div>
        ))}
      </div>

      {slideCount > 1 && (
        <div className="mt-7 flex items-center justify-between gap-4">
          {/* Points d'avancement */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label={`Position dans ${label}`}>
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Aller à l'élément ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === active ? 'w-8 bg-[#B01E23]' : 'w-2 bg-black/20 hover:bg-black/40'
                }`}
              />
            ))}
            <span className="ml-2 text-[11px] font-mono-tabular text-[#1A1A1A]/55">
              {active + 1}/{slideCount}
            </span>
          </div>

          {/* Flèches */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label={ariaLabelPrev}
              className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] hover:text-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label={ariaLabelNext}
              className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] hover:text-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
