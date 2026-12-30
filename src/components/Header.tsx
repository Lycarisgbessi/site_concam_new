import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowRight, Mail, Phone } from 'lucide-react';
import { ResilientImage } from './ConcamMotifs';
import { SocialLinks } from './SocialLinks';
import { nomDeuxLignes, styleFamille } from '../shared/servicesVisuels';
import type { ContactParameters, FamilleService } from '../types';

export function Header({
  families,
  contact,
}: {
  families: FamilleService[];
  contact: ContactParameters | null;
}) {
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const megaOpenRef = useRef<boolean>(false);

  const setMegaState = (next: boolean) => {
    megaOpenRef.current = next;
    setMegaOpen(next);
  };

  useEffect(() => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setMegaState(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMegaState(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, megaOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (!megaOpenRef.current) {
      hoverOpenedAtRef.current = Date.now();
      setMegaState(true);
    }
  };

  const handleTriggerClick = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (megaOpenRef.current && Date.now() - hoverOpenedAtRef.current < 450) {
      return;
    }
    setMegaState(!megaOpenRef.current);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setMegaState(false), 200);
  };

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const telephonePrincipal = contact?.telephones?.[0] ?? '+224 622 85 70 35';
  const courrielPrincipal = contact?.courriels?.[0] ?? 'agenceconcam@gmail.com';

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-shadow duration-200 bg-[#B01E23] border-b border-black/15 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        {/* Bande épaisse : le logo contour ampoule ressort pleinement */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1 : marque CONCAM — logo blanc officiel (contours de l'ampoule derrière le nom) */}
          <Link
            to="/"
            aria-label="Accueil Agence CONCAM"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded-sm shrink-0"
          >
            <img
              src="/src/assets/brand/concam-logo-contour.png"
              alt="CONCAM"
              className="h-14 sm:h-16 w-auto select-none"
              draggable={false}
            />
          </Link>

          {/* Zone 2 : 4 entrées de navigation principales */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white"
          >
            <Link
              to="/a-propos"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/a-propos')
                  ? 'border-white text-white font-semibold'
                  : 'border-transparent hover:text-white/80'
              }`}
            >
              À propos
            </Link>

            <div
              className="relative h-20 flex items-center"
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="true"
                onClick={handleTriggerClick}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive('/services')
                    ? 'border-white text-white font-semibold'
                    : 'border-transparent hover:text-white/80'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            </div>

            <Link
              to="/boutique"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/boutique')
                  ? 'border-white text-white font-semibold'
                  : 'border-transparent hover:text-white/80'
              }`}
            >
              Boutique
            </Link>

            <Link
              to="/galerie"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/galerie')
                  ? 'border-white text-white font-semibold'
                  : 'border-transparent hover:text-white/80'
              }`}
            >
              Galerie
            </Link>

            <Link
              to="/contact"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive('/contact')
                  ? 'border-white text-white font-semibold'
                  : 'border-transparent hover:text-white/80'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3 : contacts directs (le « Demander un devis » reste dans le héros de l'accueil) */}
          <div className="flex items-center gap-3 lg:gap-4 shrink-0">
            <div className="hidden lg:flex items-center gap-3.5">
              <a
                href={`tel:${telephonePrincipal.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors group"
                aria-label={`Appeler l'agence au ${telephonePrincipal}`}
              >
                <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-white group-hover:text-[#B01E23] text-white inline-flex items-center justify-center transition-colors">
                  <Phone className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                  {telephonePrincipal}
                </span>
              </a>
              <span aria-hidden="true" className="w-px h-6 bg-white/25" />
              <a
                href={`mailto:${courrielPrincipal}`}
                className="hidden xl:inline-flex items-center gap-2 text-white hover:text-white/80 transition-colors group"
                aria-label={`Écrire à l'agence : ${courrielPrincipal}`}
              >
                <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-white group-hover:text-[#B01E23] text-white inline-flex items-center justify-center transition-colors">
                  <Mail className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <span className="text-sm font-medium whitespace-nowrap">{courrielPrincipal}</span>
              </a>
              <span aria-hidden="true" className="w-px h-6 bg-white/25" />
              <SocialLinks contact={contact} variant="clair" taille="md" />
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Menu className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Illustrated 7-Family Mega-Menu (Pattern moo.com) */}
        {megaOpen && (
          <div
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
            className="hidden md:block absolute left-0 right-0 top-full bg-white border-b border-black/10 shadow-xl z-50"
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B01E23] tabular-nums">
                    Catalogue complet — {families.length} familles ·{' '}
                    {families.reduce((acc, f) => acc + (f.sous_services_count ?? 0), 0)} solutions
                  </p>
                  <p className="text-sm text-[#1A1A1A]/75 mt-0.5">
                    Explorez nos pôles Création & Design et Marquage & Impression.
                  </p>
                </div>
                <Link
                  to="/services"
                  onClick={() => setMegaState(false)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B01E23] hover:text-[#7A1A1E] whitespace-nowrap"
                >
                  <span>Voir toutes les familles</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                {families.map((fam) => {
                  const style = styleFamille(fam.slug);
                  const [ligne1, ligne2] = nomDeuxLignes(fam.nom);
                  const IconeFamille = style.icone;
                  return (
                    <div
                      key={fam.id}
                      className="group flex flex-col rounded-lg border border-black/8 bg-[#F4F3F3]/60 hover:bg-white hover:border-[#B01E23]/40 transition-colors p-2.5"
                    >
                      <Link
                        to={`/services/${fam.slug}`}
                        onClick={() => setMegaState(false)}
                        className="block"
                      >
                        <div className="relative aspect-[4/3] rounded overflow-hidden bg-white mb-2.5">
                          <ResilientImage
                            src={fam.media_couverture?.url}
                            alt={fam.media_couverture?.texte_alternatif || fam.nom}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span
                            className="absolute -bottom-1.5 left-2 w-7 h-7 rounded-full shadow-md inline-flex items-center justify-center text-white"
                            style={{ backgroundColor: style.couleur }}
                          >
                            <IconeFamille className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </span>
                        </div>
                        <h3
                          className="font-display text-xs font-bold leading-snug mt-1.5 transition-colors"
                          style={{ color: style.couleur }}
                        >
                          {ligne1}
                          {ligne2 && (
                            <>
                              <br />
                              {ligne2}
                            </>
                          )}
                        </h3>
                      </Link>
                    <ul className="mt-2 space-y-1">
                      {(fam.exemples ?? []).slice(0, 3).map((ex) => (
                        <li key={ex.id}>
                          <Link
                            to={`/services/${fam.slug}/${ex.slug}`}
                            onClick={() => setMegaState(false)}
                            className="block text-[11px] text-[#1A1A1A]/75 hover:text-[#B01E23] truncate"
                          >
                            {ex.nom}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Full-Screen Mobile Menu Panel (Pattern tesla.com) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-0 z-50 bg-white flex flex-col overflow-y-auto md:hidden"
        >
          <div className="h-20 px-4 flex items-center justify-between bg-[#B01E23] border-b border-black/15 shrink-0">
            <Link to="/" onClick={() => setMobileOpen(false)} className="shrink-0">
              <img
                src="/src/assets/brand/concam-logo-contour.png"
                alt="CONCAM"
                className="h-11 w-auto select-none"
                draggable={false}
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fermer le menu"
              className="w-11 h-11 inline-flex items-center justify-center rounded-md text-white hover:bg-white/15 cursor-pointer"
            >
              <X className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex-1 px-6 py-8 flex flex-col justify-between gap-8">
            <nav className="flex flex-col gap-5" aria-label="Menu mobile principal">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Accueil
              </Link>
              <Link
                to="/a-propos"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                À propos
              </Link>
              <div>
                <Link
                  to="/services"
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
                >
                  Services
                </Link>
                <div className="mt-3 pl-3 border-l border-black/15 grid grid-cols-1 gap-2">
                  {families.map((fam) => (
                    <Link
                      key={fam.id}
                      to={`/services/${fam.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm text-[#1A1A1A]/80 hover:text-[#B01E23] py-1"
                    >
                      {fam.nom}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                to="/boutique"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Boutique
              </Link>
              <Link
                to="/galerie"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Galerie
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="font-display text-2xl font-bold text-[#1A1A1A] hover:text-[#B01E23]"
              >
                Contact
              </Link>
            </nav>

            <div className="pt-4 border-t border-black/10 space-y-3">
              <Link
                to="/contact?intent=devis"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md"
              >
                Demander un devis
              </Link>
              <Link
                to="/mentions-legales"
                onClick={() => setMobileOpen(false)}
                className="block text-center text-xs text-[#1A1A1A]/70 py-2"
              >
                Mentions légales et confidentialité
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
