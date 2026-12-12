import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface NetworkInfoLike {
  effectiveType?: string;
  saveData?: boolean;
}

export function useMotionAllowed(): boolean {
  const prefersReduced = useReducedMotion();
  const [slowConnection, setSlowConnection] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: NetworkInfoLike };
    const conn = nav.connection;
    if (conn) {
      const check = () => {
        setSlowConnection(
          Boolean(conn.saveData) ||
            conn.effectiveType === 'slow-2g' ||
            conn.effectiveType === '2g',
        );
      };
      check();
    }
  }, []);

  return !prefersReduced && !slowConnection;
}

export function RevealOnScroll({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const allowed = useMotionAllowed();

  if (!allowed) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxLayer({
  children,
  offset = 60,
  className = '',
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  const isPositioned = className.includes('absolute') || className.includes('fixed');

  return (
    <div ref={ref} className={`${isPositioned ? '' : 'relative '}overflow-hidden ${className}`}>
      {allowed ? (
        <motion.div
          style={{ y }}
          className="relative w-full h-[136%] -top-[18%] will-change-transform"
        >
          {children}
        </motion.div>
      ) : (
        <div className="w-full h-full">{children}</div>
      )}
    </div>
  );
}

export function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
  pad,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  /** Nombre minimal de chiffres affichés : 7 avec pad=2 s'anime et s'affiche « 07 ». */
  pad?: number;
}) {
  // Animation « chronomètre » explicitement demandée : elle tourne pour tous les
  // publics (1,7 s, transform-free, sans coût réseau) — préfère-reduced-motion inclus.
  const [value, setValue] = useState(target);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  const formatter = (v: number) => {
    const n = String(v);
    return pad && n.length < pad ? n.padStart(pad, '0') : n;
  };

  useEffect(() => {
    if (started) {
      setValue(target);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '120px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [started, target]);

  useEffect(() => {
    if (!started) {
      setValue(target);
      return;
    }

    // Style chronomètre : départ de zéro, envolée rapide puis freinage exponentiel.
    const duration = 1700;
    const start = performance.now();

    let rafId = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // easeOutExpo : très rapide au début, presque immobile à l'approche de la cible.
      const eased = progress >= 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatter(value)}
      {suffix}
    </span>
  );
}
