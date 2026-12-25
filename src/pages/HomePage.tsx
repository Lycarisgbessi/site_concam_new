import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  MapPin,
  Mail,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  AmpouleWatermark,
  DotGridTexture,
  MotifsCorner,
  ResilientImage,
  TriangleSwarm,
} from '../components/ConcamMotifs';
import {
  AnimatedCounter,
  RevealOnScroll,
  useMotionAllowed,
} from '../components/MotionPrimitives';
import { MagazineCoversCarousel } from '../components/MagazineCoversCarousel';
import { SocialLinks } from '../components/SocialLinks';
import {
  HeroCarouselBackground,
  resolveSlidesFromIds,
  type HeroSlide,
} from '../components/HeroCarouselBackground';
import { ParallaxVideoBand } from '../components/ParallaxVideoBand';
import { PortraitVideoFlankDock } from '../components/PortraitVideoFlankDock';
import type {
  ContactParameters,
  FamilleService,
  GalleryItem,
  MediaAsset,
  PageRecord,
  ParallaxVideoSectionConfig,
  PortraitFlankSlotConfig,
  Produit,
  VitrineExperienceConfig,
} from '../types';
import { prixAchatDepart } from '../shared/utils';

const HOME_FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 'home-1',
    url: '/src/assets/photos/service-habillage-de-bureaux-et-open-space.jpg',
    alt: 'Habillage de bureaux et open-space conçu par l’Agence CONCAM à Conakry',
    type: 'image',
  },
  {
    id: 'home-2',
    url: '/src/assets/photos/concam-textile-sacs-sweats.jpg',
    alt: 'Objets publicitaires et marquage textile personnalisés CONCAM',
    type: 'image',
  },
  {
    id: 'home-3',
    url: '/src/assets/photos/service-stands-modulaires-et-parapluies.jpg',
    alt: 'Stands modulaires et dispositifs événementiels conçus par CONCAM',
    type: 'image',
  },
  {
    id: 'home-4',
    url: '/src/assets/photos/concam-stylos.jpg',
    alt: 'Stylos personnalisés et papeterie d’entreprise CONCAM',
    type: 'image',
  },
  {
    id: 'home-5',
    url: '/src/assets/photos/service-enseignes-lumineuses-led.jpg',
    alt: 'Signalétique 3D, totems et enseignes lumineuses à Conakry',
    type: 'image',
  },
];

const DEFAULT_HOME_PARALLAX: ParallaxVideoSectionConfig = {
  id: 'px-accueil-atelier',
  actif: true,
  placement: 'accueil_milieu',
  sur_titre: 'Immersion Studio & Ateliers · Kaloum',
  titre: 'De la conception graphique à l’impression grand format',
  sous_titre:
    'Découvrez nos chaînes de production en mouvement : stands modulaires, enseignes LED 3D, marquage textile et éditions prestige.',
  cta_label: 'Explorer le catalogue complet',
  cta_href: '/services',
  media_id: '11111111-1111-4111-8111-111111111201',
};

const DEFAULT_SERVICES_DOCK: PortraitFlankSlotConfig = {
  id: 'dock-accueil-services',
  actif: true,
  placement: 'accueil_services',
  badge: 'Motion Design · CONCAM',
  auto_retract: true,
  loop_playlist: false,
  videos: [
    {
      id: 'pv-1',
      media_id: '11111111-1111-4111-8111-111111111202',
      titre: 'Studio & Signalétique 3D',
      sous_titre: 'Enseignes lumineuses et identité architecturale',
    },
    {
      id: 'pv-2',
      media_id: '11111111-1111-4111-8111-111111111203',
      titre: 'Marquage & Magazine Réussite',
      sous_titre: 'Objets publicitaires, textiles brodés et édition',
    },
  ],
};

const DEFAULT_POLES_DOCK: PortraitFlankSlotConfig = {
  id: 'dock-accueil-poles',
  actif: true,
  placement: 'accueil_poles',
  badge: 'Aperçu Vertical · Ateliers',
  auto_retract: true,
  loop_playlist: false,
  videos: [
    {
      id: 'pv-3',
      media_id: '11111111-1111-4111-8111-111111111203',
      titre: 'Savoir-faire Marquage',
      sous_titre: 'Production série & finitions premium',
    },
    {
      id: 'pv-4',
      media_id: '11111111-1111-4111-8111-111111111202',
      titre: 'Création & Pose sur site',
      sous_titre: 'Accompagnement complet à Conakry',
    },
  ],
};

export function HomePage({
  families,
  contact,
  vitrine,
  vitrineMediaMap,
}: {
  families: FamilleService[];
  contact: ContactParameters | null;
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const [page, setPage] = useState<PageRecord | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [produitsBoutique, setProduitsBoutique] = useState<Produit[]>([]);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const motionAllowed = useMotionAllowed();

  useEffect(() => {
    document.title = 'Agence CONCAM — Pour une communication bien orchestrée | Conakry';
    apiFetch<{ page: PageRecord }>('/api/pages/accueil')
      .then((res) => setPage(res.page))
      .catch(() => {});
    apiFetch<{ items: GalleryItem[] }>('/api/galerie')
      .then((res) => setGalleryItems(res.items.slice(0, 8)))
      .catch(() => {});
    apiFetch<{ produits: Produit[] }>('/api/produits')
      .then((res) => setProduitsBoutique((res.produits ?? []).slice(0, 12)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!motionAllowed || carouselPaused || galleryItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % galleryItems.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [motionAllowed, carouselPaused, galleryItems.length]);

  const contenu = (page?.contenu ?? {}) as Record<string, unknown>;
  const mediaMap = (page?.mediaMap ?? {}) as Record<string, MediaAsset>;
  const combinedMediaMap: Record<string, MediaAsset> = {
    ...(vitrineMediaMap ?? {}),
    ...mediaMap,
  };

  const chiffres = (contenu.chiffres_cles as Array<{
    valeur: number;
    prefixe?: string;
    suffixe?: string;
    label: string;
    pad?: number;
  }>) ?? [
    { valeur: 2012, prefixe: '', suffixe: '', label: 'Création de l’agence à Kaloum' },
    { valeur: 10, prefixe: '', suffixe: '', label: 'Familles de services', pad: 2 },
    { valeur: 360, prefixe: '', suffixe: '°', label: 'Approche 360°' },
    { valeur: 2016, prefixe: '', suffixe: '', label: 'Démarrage des activités' },
  ];

  const deuxPoles = (contenu.deux_poles as Record<string, string>) ?? {
    titre: 'Deux pôles d’expertise complémentaires',
    sous_titre:
      'De la création graphique à la production industrielle, toute la chaîne de valeur sous un même toit.',
    creation_titre: 'Création et Design',
    creation_texte:
      'Conseil stratégique, identité visuelle, décoration numérique, signalétique architecturale et l’édition du magazine Réussite.',
    creation_image_id: '11111111-1111-4111-8111-111111111412',
    marquage_titre: 'Marquage et Impression',
    marquage_texte:
      'Impression numérique et offset haute fidélité, marquage d’objets publicitaires, textiles brodés, présentoirs et dispositifs événementiels clé en main.',
    marquage_image_id: '11111111-1111-4111-8111-111111111103',
  };

  const magazine = (contenu.magazine_reussite as Record<string, string>) ?? {
    badge: 'Édition',
    titre: 'Magazine Réussite',
    sous_titre: 'Le journal de l’entreprenariat, de l’excellence et du leadership des Guinéens.',
    texte:
      'Fondé en octobre 2016 par l’Agence CONCAM, le magazine Réussite met en lumière les parcours inspirants, les entrepreneurs bâtisseurs et les initiatives économiques qui font rayonner la Guinée.',
    cta: 'Découvrir notre histoire éditoriale',
    image_id: '11111111-1111-4111-8111-111111111106',
  };

  const partenaires = (contenu.confiance_partenaires as string[]) ?? [
    'Ecobank Guinée — Programme Ellever',
    'Institutions publiques & Ministères',
    'Entreprises minières & industrielles',
    'Banques & Assurances de Kaloum',
    'Organisations internationales & ONG',
    'PME & Entrepreneurs de Guinée',
  ];

  const contactFinal = (contenu.contact_final as Record<string, string>) ?? {
    titre: 'Un projet de communication à orchestrer ?',
    sous_titre:
      'Notre équipe de Kaloum étudie votre cahier des charges et vous transmet un devis détaillé sous 24 heures ouvrées.',
    cta: 'Demander un devis',
  };

  const heroCarousel = vitrine?.hero_carousels?.['accueil'];
  const baseHeroFallback: HeroSlide[] = page?.media
    ? [
        {
          id: page.media.id,
          url: page.media.url,
          alt: page.media.texte_alternatif,
          type: page.media.type,
        },
        ...HOME_FALLBACK_SLIDES.filter((s) => s.url !== page.media?.url),
      ]
    : HOME_FALLBACK_SLIDES;

  const heroSlides = resolveSlidesFromIds(
    heroCarousel?.media_ids,
    combinedMediaMap,
    baseHeroFallback,
  );

  const accueilParallax =
    vitrine?.parallax_videos?.find((p) => p.placement === 'accueil_milieu') ??
    DEFAULT_HOME_PARALLAX;
  const accueilParallaxMedia = accueilParallax.media_id
    ? combinedMediaMap[accueilParallax.media_id] ?? null
    : null;

  const servicesDock =
    vitrine?.portrait_docks?.find((d) => d.placement === 'accueil_services') ??
    DEFAULT_SERVICES_DOCK;
  const polesDock =
    vitrine?.portrait_docks?.find((d) => d.placement === 'accueil_poles') ??
    DEFAULT_POLES_DOCK;

  const creationImg =
    combinedMediaMap[deuxPoles.creation_image_id]?.url ??
    '/src/assets/photos/service-papier-peint-personnalise.jpg';
  const marquageImg =
    combinedMediaMap[deuxPoles.marquage_image_id]?.url ??
    '/src/assets/photos/concam-textile-sacs-sweats.jpg';

  const activeSlide = galleryItems[carouselIdx];

  return (
    <div>
      {/* S1. HERO PLEINE PAGE AVEC CARROUSEL DÉFILANT EN ARRIÈRE-PLAN */}
      <section className="relative min-h-[72vh] lg:min-h-[82vh] flex items-center justify-center overflow-hidden bg-[#1A1A1A] text-white">
        <HeroCarouselBackground
          slides={heroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 4800}
          parallaxOffset={48}
          emphasized
          scrimClassName="bg-gradient-to-b from-black/72 via-black/56 to-black/82"
        />

        {/* Motifs géométriques officiels CONCAM (extraction du bandeau de l'agence) */}
        <MotifsCorner className="hidden lg:block absolute right-0 top-0 h-[58%] w-auto opacity-90 z-[5]" />
        <img
          src="/src/assets/brand/concam-ampoule-web.png"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute left-6 lg:left-14 top-16 h-24 lg:h-32 w-auto opacity-90 z-[5] pointer-events-none select-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center anim-fade-up">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-sm bg-white text-[#1A1A1A] text-xs font-bold tracking-wide shadow-md mb-6" style={{ animationDelay: '120ms' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="12,2 2,21 22,21" fill="#B01E23" />
            </svg>
            <span>
              {(contenu.hero_sur_titre as string) ??
                'Agence de communication 360° · Kaloum, Conakry · Depuis 2012'}
            </span>
          </div>

          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[1.06]"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4.25rem)' }}
          >
            {page?.hero_titre ?? 'CONCAM'}
          </h1>

          <p
            className="mt-4 font-display font-medium text-white/90 max-w-3xl mx-auto leading-snug"
            style={{ fontSize: 'clamp(1.15rem, 2.2vw, 1.75rem)' }}
          >
            {page?.hero_sous_titre ?? 'Pour une communication bien orchestrée'}
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/contact?intent=devis"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md shadow-lg transition-colors whitespace-nowrap"
            >
              <span>{(contenu.hero_cta_devis as string) ?? 'Demander un devis'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/35 rounded-md transition-colors whitespace-nowrap"
            >
              {(contenu.hero_cta_services as string) ?? 'Découvrir nos services'}
            </Link>
          </div>
        </div>
      </section>

      {/* S2. CHIFFRES CLÉS — BANDE ANTHRACITE, COMPTEURS FAÇON CHRONOMÈTRE */}
      <section aria-label="Chiffres clés de l'Agence CONCAM" className="relative overflow-hidden bg-[#1A1A1A] text-white">
        <MotifsCorner className="hidden lg:block absolute right-2 bottom-2 h-44 w-auto opacity-25 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/10 gap-y-12 gap-x-6">
            {chiffres.map((item, idx) => (
              <div key={idx} className="relative px-2 lg:px-6 text-center">
                {/* Filets aux couleurs de la marque : rouge principal, bleu et orange en écho */}
                <div
                  className="mx-auto w-14 h-[3px] rounded-full anim-rule-x"
                  style={{
                    backgroundColor: ['#B01E23', '#1878C0', '#F07800', '#F2E9D5'][idx % 4],
                    animationDelay: `${180 + idx * 150}ms`,
                  }}
                />
                <div
                  className="mt-6 font-display font-extrabold tracking-tight leading-none"
                  style={{ fontSize: 'clamp(2.4rem, 4.6vw, 3.6rem)' }}
                >
                  <span className="bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent tabular-nums">
                    <AnimatedCounter
                      target={item.valeur}
                      prefix={item.prefixe ?? ''}
                      suffix={item.suffixe ?? ''}
                      pad={item.pad}
                    />
                  </span>
                </div>
                <p className="mt-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-white/55 leading-relaxed">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* S3. GRILLE DES 7 FAMILLES + VITRINE VIDÉO PORTRAIT SUR LE FLANC DROIT */}
      <section className="relative bg-[#F4F3F3] py-20 overflow-x-clip">
        <AmpouleWatermark className="hidden md:block absolute -left-12 top-10 w-64 h-64 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold tracking-wider uppercase mb-3">
                Nos Services
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
                Dix familles pour couvrir toute votre communication
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B01E23] hover:text-[#7A1A1E] whitespace-nowrap shrink-0"
            >
              <span className="tabular-nums">
                Explorer les {families.reduce((acc, f) => acc + (f.sous_services_count ?? 0), 0)} fiches détaillées
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </RevealOnScroll>

          <PortraitVideoFlankDock
            dock={servicesDock}
            mediaMap={combinedMediaMap}
            sectionLabel="Nos Services"
          >
            {() => <ServicesMarquee families={families} />}
          </PortraitVideoFlankDock>
        </div>
      </section>

      {/* S4. DEUX PÔLES + VITRINE VIDÉO PORTRAIT SUR LE FLANC DROIT */}
      <section className="bg-white py-20 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
              {deuxPoles.titre}
            </h2>
            <p className="mt-3 text-base text-[#1A1A1A]/75">{deuxPoles.sous_titre}</p>
          </RevealOnScroll>

          <PortraitVideoFlankDock
            dock={polesDock}
            mediaMap={combinedMediaMap}
            sectionLabel="Deux pôles d’expertise"
          >
            {(compressed) => (
              <div
                data-compressed={compressed ? 'true' : 'false'}
                className={`grid items-stretch ${
                  compressed ? 'grid-cols-1 md:grid-cols-2 gap-5' : 'grid-cols-1 lg:grid-cols-2 gap-8'
                }`}
              >
                {/* Pôle 1 : Création et Design */}
                <RevealOnScroll className="flex flex-col rounded-2xl border border-black/10 bg-[#F4F3F3] overflow-hidden">
                  <div className="aspect-[16/10] overflow-hidden bg-white">
                    <ResilientImage
                      src={creationImg}
                      alt={deuxPoles.creation_titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={compressed ? 'p-6 flex-1 flex flex-col justify-between' : 'p-8 flex-1 flex flex-col justify-between'}>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                        Pôle 01
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold text-[#1A1A1A]">
                        {deuxPoles.creation_titre}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/80 leading-relaxed">
                        {deuxPoles.creation_texte}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to="/services?pole=creation"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md transition-colors"
                      >
                        <span>Voir les services Création</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to="/contact?intent=devis"
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-white hover:bg-black/5 border border-black/15 rounded-md transition-colors"
                      >
                        Nous contacter
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>

                {/* Pôle 2 : Marquage et Impression */}
                <RevealOnScroll
                  delay={0.08}
                  className="flex flex-col rounded-2xl border border-[#B01E23]/25 bg-white overflow-hidden"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#F4F3F3]">
                    <ResilientImage
                      src={marquageImg}
                      alt={deuxPoles.marquage_titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={compressed ? 'p-6 flex-1 flex flex-col justify-between' : 'p-8 flex-1 flex flex-col justify-between'}>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
                        Pôle 02
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold text-[#1A1A1A]">
                        {deuxPoles.marquage_titre}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/80 leading-relaxed">
                        {deuxPoles.marquage_texte}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to="/services?pole=marquage"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
                      >
                        <span>Voir les services Marquage</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to="/contact?intent=devis"
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
                      >
                        Demander un devis
                      </Link>
                    </div>
                  </div>
                </RevealOnScroll>
              </div>
            )}
          </PortraitVideoFlankDock>
        </div>
      </section>

      {/* SECTION PARALLAXE AVEC VIDÉO ANIMÉE EN ARRIÈRE-PLAN */}
      <ParallaxVideoBand config={accueilParallax} media={accueilParallaxMedia} />

      {/* S5. CARROUSEL DE RÉALISATIONS */}
      {galleryItems.length > 0 && (
        <section className="bg-[#F4F3F3] py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold tracking-wider uppercase mb-3">
                  Réalisations
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
                  Exemples de productions livrées
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((prev) => (prev - 1 + galleryItems.length) % galleryItems.length)
                  }
                  aria-label="Réalisation précédente"
                  className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((prev) => (prev + 1) % galleryItems.length)}
                  aria-label="Réalisation suivante"
                  className="w-11 h-11 rounded-md bg-white border border-black/10 hover:border-[#B01E23] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {activeSlide && (
              <div
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
                className="relative rounded-2xl overflow-hidden bg-white border border-black/10 grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                {/* Barre d'avancement de la lecture automatique (transform uniquement) */}
                <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[3px] z-20 bg-black/5 overflow-hidden">
                  <div
                    key={carouselIdx}
                    className="h-full w-full bg-[#B01E23] origin-left anim-progress"
                    style={{
                      animationDuration: '4500ms',
                      animationPlayState: carouselPaused || !motionAllowed ? 'paused' : 'running',
                      opacity: carouselPaused || !motionAllowed ? 0 : 1,
                    }}
                  />
                </div>

                <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[420px] bg-[#1A1A1A] overflow-hidden">
                  {/* Clé par réalisation : chaque changement rejoue le fondu + zoom */}
                  <div key={activeSlide.id} className="anim-fade-scale w-full h-full">
                    <ResilientImage
                      src={activeSlide.media.url}
                      alt={activeSlide.media.texte_alternatif || activeSlide.titre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-between bg-white">
                  <div key={`texte-${activeSlide.id}`} className="anim-fade-up">
                    <div className="text-xs font-semibold text-[#B01E23] uppercase tracking-wider">
                      {activeSlide.famille?.nom ?? 'Réalisation CONCAM'} ·{' '}
                      <span className="tabular-nums">
                        {carouselIdx + 1}/{galleryItems.length}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-[#1A1A1A]">
                      {activeSlide.titre}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed">
                      {activeSlide.legende}
                    </p>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="flex items-center gap-2">
                      {galleryItems.map((it, idx) => (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => setCarouselIdx(idx)}
                          aria-label={`Afficher la réalisation ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === carouselIdx ? 'w-8 bg-[#B01E23]' : 'w-2 bg-black/20'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        to="/galerie"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
                      >
                        <span>Voir toute la galerie</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to={`/contact?famille=${activeSlide.famille?.slug ?? ''}&sujet=${encodeURIComponent(
                          `Demande similaire : ${activeSlide.titre}`,
                        )}`}
                        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors"
                      >
                        Demander un devis similaire
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Vignettes cliquables */}
            <div
              className="mt-6 flex items-center gap-3 overflow-x-auto scrollbar-hide pb-1"
              role="tablist"
              aria-label="Choisir une réalisation"
            >
              {galleryItems.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === carouselIdx}
                  aria-label={`Afficher la réalisation ${idx + 1} : ${it.titre}`}
                  onClick={() => setCarouselIdx(idx)}
                  className={`relative shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-300 ${
                    idx === carouselIdx
                      ? 'border-[#B01E23] opacity-100 scale-[1.03]'
                      : 'border-transparent opacity-55 hover:opacity-90'
                  }`}
                >
                  <ResilientImage src={it.media.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* S5bis. VITRINE DE LA BOUTIQUE — PRODUITS À VENDRE ET À LOUER */}
      {produitsBoutique.length > 0 && (
        <section className="bg-white py-20 overflow-hidden border-t border-black/8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <span className="inline-block px-3 py-1 rounded-sm bg-[#B01E23] text-white text-xs font-bold tracking-wider uppercase mb-3">
                  Notre boutique
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight">
                  Produits à vendre et à louer
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed">
                  Roll-ups, oriflammes, barnums, comptoirs, photocalls et objets publicitaires —{' '}
                  <strong className="font-semibold text-[#1A1A1A]">vendus vierges</strong>, prêts à
                  recevoir votre marquage, ou disponibles en location journalière avec installation.
                </p>
              </div>
              <Link
                to="/produits"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#B01E23] hover:text-[#7A1A1E] whitespace-nowrap shrink-0"
              >
                <span>Visiter la boutique et commander</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </RevealOnScroll>

            <BoutiqueMarquee produits={produitsBoutique} motionAllowed={motionAllowed} />
          </div>
        </section>
      )}

      {/* S6. BANDEAU ÉDITORIAL : MAGAZINE RÉUSSITE */}
      <section className="relative bg-white py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden border border-black/10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-[#B01E23] text-white p-8 sm:p-12 flex flex-col justify-center relative overflow-hidden">
              <TriangleSwarm className="absolute -right-8 -bottom-8 w-52 h-44 opacity-30" />
              <div className="relative z-10">
                <span className="inline-block px-3 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-5">
                  {magazine.badge}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {magazine.titre}
                </h2>
                <p className="mt-3 text-base sm:text-lg font-semibold text-white/95">
                  {magazine.sous_titre}
                </p>
                <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                  {magazine.texte}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/a-propos#magazine"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-white text-[#B01E23] hover:bg-[#F4F3F3] rounded-md transition-colors"
                  >
                    <span>{magazine.cta}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                  <Link
                    to="/services/presse-et-medias"
                    className="inline-flex items-center px-6 py-3 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors"
                  >
                    Insérer une publicité
                  </Link>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 bg-[#F4F3F3] min-h-[340px] flex items-center justify-center p-6 sm:p-10">
              {/* Couvertures réelles du magazine, en rotation — clic vers reussitemagazine.info */}
              <MagazineCoversCarousel className="w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* S7. CONFIANCE — BANDE DÉFILANTE DISCRÈTE */}
      <section aria-label="Secteurs et partenaires de confiance" className="bg-[#F4F3F3] border-y border-black/8 py-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60 text-center">
            Ils nous font confiance à Conakry et en Guinée
          </p>
        </div>
        <div className="relative flex overflow-hidden">
          <div className={`flex gap-10 whitespace-nowrap ${motionAllowed ? 'animate-concam-marquee' : 'flex-wrap justify-center px-4'}`}>
            {[...partenaires, ...(motionAllowed ? partenaires : [])].map((label, idx) => (
              <span
                key={idx}
                className="font-display text-sm sm:text-base font-bold text-[#1A1A1A]/75 px-4 py-1"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* S8. CONTACT FINAL */}
      <section className="relative bg-white py-20 overflow-hidden">
        <DotGridTexture className="absolute inset-0 opacity-50" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#B01E23] text-white p-8 sm:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {contactFinal.titre}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                  {contactFinal.sous_titre}
                </p>
                <div className="mt-6 space-y-2 text-xs sm:text-sm text-white/85">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{contact?.adresse ?? 'Carrefour Mvan, Kaloum, Conakry'}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{(contact?.telephones ?? ['+224 622 85 70 35', '+224 620 42 87 29']).join(' · ')}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{(contact?.courriels ?? ['agenceconcam@gmail.com']).join(' · ')}</span>
                  </p>
                </div>
                <div className="mt-7">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/60 mb-3">
                    Suivez-nous
                  </p>
                  <SocialLinks contact={contact} variant="clair" />
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link
                  to="/contact?intent=devis"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-bold bg-white text-[#B01E23] hover:bg-[#F4F3F3] rounded-md shadow-md transition-colors whitespace-nowrap"
                >
                  <span>{contactFinal.cta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
                >
                  Nous contacter
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Carte horizontale d'une famille de services : visuel à gauche, contenu à droite.
 * Conçue pour la bande défilante continue (hauteur fixe, troncatures maîtrisées).
 */
function CarteServiceHorizontale({
  fam,
  idx,
}: {
  fam: FamilleService;
  idx: number;
}) {
  const couleur = ['#B01E23', '#1878C0', '#F07800'][idx % 3];
  return (
    <article className="group relative flex h-[244px] w-[560px] max-w-[86vw] shrink-0 overflow-hidden rounded-xl border border-black/8 bg-white card-lift">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#B01E23] to-[#7A1A1E] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-20"
      />
      {/* Visuel plein hauteur */}
      <Link
        to={`/services/${fam.slug}`}
        className="relative w-[190px] sm:w-[215px] shrink-0 overflow-hidden bg-[#F4F3F3]"
      >
        <DotGridTexture className="absolute inset-0 opacity-40 z-0" />
        <ResilientImage
          src={fam.media_couverture?.url}
          alt={fam.media_couverture?.texte_alternatif || fam.nom}
          className="absolute inset-0 z-10 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-r from-transparent via-transparent to-black/25"
        />
      </Link>

      {/* Contenu */}
      <div className="relative flex flex-1 min-w-0 flex-col justify-between p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center min-w-[2.1rem] h-7 px-1.5 rounded-md text-white text-[11px] font-bold font-mono-tabular border border-white/25"
              style={{ backgroundColor: couleur }}
            >
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="text-[11px] text-[#1A1A1A]/60 font-medium truncate">
              {fam.pole} · <span className="tabular-nums">{fam.sous_services_count}</span> solutions
            </span>
          </div>
          <h3 className="mt-2.5 font-display text-lg font-bold text-[#1A1A1A] group-hover:text-[#B01E23] transition-colors truncate">
            <Link to={`/services/${fam.slug}`}>{fam.nom}</Link>
          </h3>
          <p className="mt-1.5 text-[13px] leading-snug text-[#1A1A1A]/75 line-clamp-2">
            {fam.resume}
          </p>
          <ul className="mt-2.5 space-y-0.5">
            {(fam.exemples ?? []).slice(0, 2).map((ex) => (
              <li key={ex.id}>
                <Link
                  to={`/services/${fam.slug}/${ex.slug}`}
                  className="text-[11.5px] text-[#1A1A1A]/75 hover:text-[#B01E23] flex items-center gap-1.5"
                >
                  <span className="w-1 h-1 rounded-full bg-[#B01E23] shrink-0" aria-hidden="true" />
                  <span className="truncate">{ex.nom}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link
          to={`/services/${fam.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B01E23] hover:text-[#7A1A1E] w-fit"
        >
          <span>Découvrir la famille</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.5}
          />
        </Link>
      </div>
    </article>
  );
}

/**
 * Carte produit de la vitrine : visuel, nom, prix « à partir de » ou location/jour,
 * badges vierge / rupture. Clic vers la boutique pour commander.
 */
function CarteProduitBoutique({ produit }: { produit: Produit }) {
  const prixAchat = prixAchatDepart(produit);
  return (
    <Link
      to="/produits"
      className="group relative flex h-[290px] w-[240px] shrink-0 flex-col overflow-hidden rounded-xl border border-black/8 bg-white card-lift"
    >
      <div className="relative h-[170px] shrink-0 overflow-hidden bg-[#F4F3F3]">
        <ResilientImage
          src={produit.media?.url}
          alt={produit.media?.texte_alternatif || produit.nom}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 z-10">
          {produit.vierge && (
            <span className="rounded bg-[#F2E9D5] px-2 py-0.5 text-[9px] font-bold text-[#1A1A1A] border border-black/10">
              Vierge
            </span>
          )}
          {!produit.disponible && (
            <span className="rounded bg-[#1A1A1A] px-2 py-0.5 text-[9px] font-bold text-white">Rupture</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="font-display text-sm font-bold text-[#1A1A1A] leading-snug line-clamp-2">
          {produit.nom}
        </h3>
        <div className="mt-2">
          {produit.vente_active && prixAchat !== null && (
            <p className="text-[13px] font-bold text-[#B01E23] tabular-nums">
              {formatPrix(prixAchat)} GNF
              <span className="ml-1 text-[10px] font-semibold text-[#1A1A1A]/55">à partir de</span>
            </p>
          )}
          {produit.location_active && produit.prix_location_jour_gnf !== null && (
            <p className="text-[11px] font-semibold text-[#1878C0] tabular-nums">
              Location {formatPrix(produit.prix_location_jour_gnf)} GNF / jour
            </p>
          )}
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#1A1A1A]/70 group-hover:text-[#B01E23] transition-colors">
            Commander
            <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function formatPrix(montant: number): string {
  return new Intl.NumberFormat('fr-FR').format(montant);
}

/**
 * Vitrine défilante des produits de la boutique : boucle parfaite (contenu dupliqué,
 * translation -50 %), pause au survol ; grille statique si le mouvement est indisponible.
 */
function BoutiqueMarquee({ produits, motionAllowed }: { produits: Produit[]; motionAllowed: boolean }) {
  if (produits.length === 0) return null;

  if (!motionAllowed) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 justify-items-center">
        {produits.slice(0, 8).map((produit) => (
          <CarteProduitBoutique key={produit.id} produit={produit} />
        ))}
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden -mx-4 sm:mx-0">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"
      />
      <div className="flex w-max animate-services-marquee py-2" style={{ ['--marquee-duree' as string]: '40s' }}>
        {[0, 1].map((copie) => (
          <div key={copie} aria-hidden={copie === 1 ? 'true' : undefined} className="flex gap-5 pr-5">
            {produits.map((produit) => (
              <CarteProduitBoutique key={`${copie}-${produit.id}`} produit={produit} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Bande défilante continue des 7 familles : les cartes horizontales avancent
 * lentement de la droite vers la gauche en boucle parfaite (le contenu est
 * dupliqué, la translation de -50 % revient exactement au départ). Animation
 * GPU pure (transform), pause au survol — elle tourne pour tous les publics.
 */
function ServicesMarquee({
  families,
}: {
  families: FamilleService[];
}) {
  if (families.length === 0) return null;

  return (
    <div className="relative overflow-hidden">
      {/* Fondus latéraux : les cartes naissent et s'évanouissent aux bords */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#F4F3F3] to-transparent z-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#F4F3F3] to-transparent z-10 pointer-events-none"
      />

      <div className="flex w-max animate-services-marquee py-2">
        {[0, 1].map((copie) => (
          <div
            key={copie}
            aria-hidden={copie === 1 ? 'true' : undefined}
            className="flex gap-6 pr-6"
          >
            {families.map((fam, idx) => (
              <CarteServiceHorizontale key={`${copie}-${fam.id}`} fam={fam} idx={idx} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
