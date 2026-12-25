import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { DotGridTexture, ResilientImage } from '../components/ConcamMotifs';
import { RevealOnScroll } from '../components/MotionPrimitives';
import { MagazineCoversCarousel } from '../components/MagazineCoversCarousel';
import {
  HeroCarouselBackground,
  resolveSlidesFromIds,
  type HeroSlide,
} from '../components/HeroCarouselBackground';
import type {
  FamilleService,
  MediaAsset,
  SousServiceItem,
  VitrineExperienceConfig,
} from '../types';

export function ServiceFamilyPage({
  vitrine,
  vitrineMediaMap,
}: {
  vitrine?: VitrineExperienceConfig | null;
  vitrineMediaMap?: Record<string, MediaAsset>;
}) {
  const { familleSlug } = useParams<{ familleSlug: string }>();
  const [family, setFamily] = useState<FamilleService | null>(null);
  const [subServices, setSubServices] = useState<SousServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!familleSlug) return;
    setLoading(true);
    setNotFound(false);
    apiFetch<{ family: FamilleService; sous_services: SousServiceItem[] }>(
      `/api/services/${familleSlug}`,
    )
      .then((res) => {
        setFamily(res.family);
        setSubServices(res.sous_services);
        document.title = `${res.family.nom} — Services | Agence CONCAM`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [familleSlug]);

  const familyHeroSlides = useMemo(() => {
    const slides: HeroSlide[] = [];
    const seenUrls = new Set<string>();

    const pushAsset = (id: string, url?: string, alt?: string, type: 'image' | 'video' = 'image') => {
      if (!url || seenUrls.has(url)) return;
      seenUrls.add(url);
      slides.push({ id, url, alt: alt || family?.nom || 'Service CONCAM', type });
    };

    if (family?.media_couverture?.url) {
      pushAsset(
        family.media_couverture.id,
        family.media_couverture.url,
        family.media_couverture.texte_alternatif || family.nom,
        family.media_couverture.type,
      );
    }

    for (const sub of subServices) {
      const img = sub.images[0];
      if (img?.url) {
        pushAsset(img.id, img.url, img.texte_alternatif || sub.nom, img.type);
      }
      if (slides.length >= 6) break;
    }

    const vitrineSlides = resolveSlidesFromIds(
      vitrine?.hero_carousels?.['services']?.media_ids,
      vitrineMediaMap,
      [],
    );
    for (const vs of vitrineSlides) {
      pushAsset(vs.id, vs.url, vs.alt, vs.type);
      if (slides.length >= 6) break;
    }

    return slides;
  }, [family, subServices, vitrine, vitrineMediaMap]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="h-8 w-64 bg-[#F4F3F3] rounded animate-pulse mb-4" />
        <div className="h-48 w-full bg-[#F4F3F3] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (notFound || !family) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold text-[#1A1A1A]">
          Famille de services introuvable
        </h1>
        <p className="mt-3 text-sm text-[#1A1A1A]/75">
          Cette catégorie n’existe pas ou n’est pas publiée actuellement.
        </p>
        <Link
          to="/services"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] rounded-md"
        >
          Retour aux 10 familles
        </Link>
      </div>
    );
  }

  const heroCarousel = vitrine?.hero_carousels?.['services'];

  return (
    <div>
      {/* Bannière carrousel en balayage de la famille */}
      <section className="relative min-h-[42vh] flex items-center bg-[#1A1A1A] text-white overflow-hidden">
        <HeroCarouselBackground
          slides={familyHeroSlides}
          mode={heroCarousel?.mode ?? 'balayage'}
          intervalMs={heroCarousel?.interval_ms ?? 3500}
          parallaxOffset={38}
          emphasized
          scrimClassName="bg-gradient-to-r from-black/88 via-black/72 to-black/52"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 w-full">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs text-white/75 mb-6">
            <Link to="/" className="hover:text-white">
              Accueil
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/services" className="hover:text-white">
              Services
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold">{family.nom}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider">
                {family.pole}
              </span>
              <span className="text-xs font-semibold text-white/85 tabular-nums">
                {subServices.length} fiches détaillées
              </span>
            </div>
            <h1
              className="font-display font-extrabold text-white tracking-tight"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              {family.nom}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed">
              {family.description_longue}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={`/contact?famille=${family.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors"
              >
                <span>Demander un devis {family.nom}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Grille complète des sous-services de la famille */}
      <section className="bg-[#F4F3F3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {subServices.map((sub, idx) => (
              <RevealOnScroll key={sub.id} delay={Math.min(idx * 0.03, 0.3)}>
                <article className="group h-full bg-white rounded-xl border border-black/8 overflow-hidden flex flex-col hover:border-[#B01E23]/40 transition-colors">
                  <Link
                    to={`/services/${family.slug}/${sub.slug}`}
                    className="relative aspect-[4/3] bg-[#F4F3F3] overflow-hidden block"
                  >
                    <DotGridTexture className="absolute inset-0 opacity-40" />
                    <ResilientImage
                      src={sub.images[0]?.url || family.media_couverture?.url}
                      alt={sub.images[0]?.texte_alternatif || sub.nom}
                      className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="font-mono-tabular text-xs font-bold text-[#B01E23]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <h2 className="mt-1 font-display text-lg font-bold text-[#1A1A1A] group-hover:text-[#B01E23] transition-colors">
                        <Link to={`/services/${family.slug}/${sub.slug}`}>{sub.nom}</Link>
                      </h2>
                      <p className="mt-2.5 text-sm text-[#1A1A1A]/75 line-clamp-3 leading-relaxed">
                        {sub.description}
                      </p>
                      {sub.usages.length > 0 && (
                        <p className="mt-3 text-xs text-[#1A1A1A]/60">
                          Usages : {sub.usages.join(' · ')}
                        </p>
                      )}
                    </div>
                    <div className="mt-5 pt-4 border-t border-black/8 flex items-center justify-between gap-2">
                      <Link
                        to={`/services/${family.slug}/${sub.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B01E23] hover:text-[#7A1A1E]"
                      >
                        <span>Voir la fiche</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </Link>
                      <Link
                        to={`/contact?famille=${family.slug}&service=${encodeURIComponent(sub.nom)}`}
                        className="text-xs font-semibold text-[#1A1A1A]/75 hover:text-[#B01E23]"
                      >
                        Devis
                      </Link>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Édition & partenaires médias — uniquement pour la famille presse-et-medias */}
      {family.slug === 'presse-et-medias' && <SectionEditionPartenaires />}
    </div>
  );
}

/**
 * Section dédiée à la famille Presse et médias : le magazine Réussite (couvertures
 * réelles en rotation, renvoi vers reussitemagazine.info) et le partenaire média
 * INFOSPRO.net (l'information de Guinée, régie publicitaire).
 */
function SectionEditionPartenaires() {
  return (
    <section className="bg-white py-16 border-t border-black/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="max-w-2xl mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B01E23]">
            Édition & partenaires médias
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#1A1A1A]">
            Deux vitrines médiatiques au service de votre visibilité
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed">
            L’Agence CONCAM édite son propre magazine et s’appuie sur des médias de référence pour
            donner de l’écho à vos annonces, publi-reportages et couvertures d’événements.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Magazine Réussite */}
          <RevealOnScroll className="rounded-2xl bg-[#1A1A1A] text-white overflow-hidden grid grid-cols-1 sm:grid-cols-2 items-stretch">
            <div className="p-7 sm:p-8 flex flex-col justify-between order-2 sm:order-1">
              <div>
                <span className="inline-block px-3 py-1 rounded-sm bg-[#B01E23] text-white text-[11px] font-bold uppercase tracking-wider mb-4">
                  Notre édition
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white">Magazine Réussite</h3>
                <p className="mt-3 text-sm text-white/80 leading-relaxed">
                  Le trimestriel des décideurs africains, fondé en octobre 2016 par l’Agence CONCAM.
                  Chaque numéro met en lumière l’entreprenariat, l’excellence et le leadership des
                  Guinéens : portraits de bâtisseurs, analyses économiques et interviews exclusives.
                </p>
                <p className="mt-3 text-sm text-white/75 leading-relaxed">
                  Insérez vos encarts publicitaires et publi-reportages au cœur d’un contenu lu par
                  les dirigeants et institutions.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="https://reussitemagazine.info/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#B01E23] hover:bg-[#7A1A1E] text-white rounded-md transition-colors"
                >
                  Visiter reussitemagazine.info
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
                <Link
                  to="/a-propos#magazine"
                  className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-white border border-white/30 hover:bg-white/10 rounded-md transition-colors"
                >
                  Notre histoire éditoriale
                </Link>
              </div>
            </div>
            <div className="p-6 flex items-center justify-center order-1 sm:order-2">
              <MagazineCoversCarousel className="w-full max-w-[220px]" />
            </div>
          </RevealOnScroll>

          {/* INFOSPRO.net */}
          <RevealOnScroll
            delay={0.08}
            className="rounded-2xl bg-[#F4F3F3] border border-black/10 overflow-hidden flex flex-col"
          >
            <div className="bg-[#1878C0] text-white px-7 py-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-extrabold">INFOSPRO.net</h3>
                <p className="text-xs font-semibold text-white/85 mt-0.5">
                  L’information de Guinée — « Le réflex info en continu »
                </p>
              </div>
              <span className="rounded bg-white/15 border border-white/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                Partenaire média
              </span>
            </div>
            <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-sm text-[#1A1A1A]/80 leading-relaxed">
                  Média numérique indépendant guinéen, INFOSPRO couvre en continu la politique,
                  l’économie, la société et la culture. Ses rubriques Politique, Économie,
                  International, Sport et Culture touchent chaque mois un lectorat large et engagé.
                </p>
                <ul className="mt-4 space-y-1.5 text-sm text-[#1A1A1A]/75">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B01E23] shrink-0" aria-hidden="true" />
                    Bannières et habillages publicitaires sur infospro.net
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B01E23] shrink-0" aria-hidden="true" />
                    Publi-reportages et articles sponsorisés rédigés par la rédaction
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B01E23] shrink-0" aria-hidden="true" />
                    Relais de vos communiqués et couverture de vos temps forts
                  </li>
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="https://infospro.net/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#1878C0] hover:bg-[#135f99] text-white rounded-md transition-colors"
                >
                  Visiter infospro.net
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
                <Link
                  to="/contact?famille=presse-et-medias&sujet=Demande%20de%20campagne%20média%20(INFOSPRO%20ou%20Magazine%20Réussite)"
                  className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-[#1A1A1A] bg-white border border-black/15 hover:border-[#B01E23] rounded-md transition-colors"
                >
                  Réserver une campagne média
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
