import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { apiFetch } from './lib/api';
import { suivreVisite } from './lib/visites';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ConsentBanner } from './components/ConsentBanner';
import { HomePage } from './pages/HomePage';

// Découpage par route : seule la page d'accueil est dans le chargement initial. Les autres
// pages, l'admin et le chatbot arrivent en chunks séparés, préchauffés dès que le navigateur
// est inactif — la première navigation reste instantanée sans alourdir le premier rendu.
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesIndexPage = lazy(() => import('./pages/ServicesIndexPage').then((m) => ({ default: m.ServicesIndexPage })));
const ServiceFamilyPage = lazy(() => import('./pages/ServiceFamilyPage').then((m) => ({ default: m.ServiceFamilyPage })));
const SubServiceDetailPage = lazy(() => import('./pages/SubServiceDetailPage').then((m) => ({ default: m.SubServiceDetailPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const BoutiquePage = lazy(() => import('./pages/BoutiquePage').then((m) => ({ default: m.BoutiquePage })));
const ServiceOrderPage = lazy(() => import('./pages/ServiceOrderPage').then((m) => ({ default: m.ServiceOrderPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const ConcamChatbot = lazy(() => import('./components/ConcamChatbot').then((m) => ({ default: m.ConcamChatbot })));

import type {
  ChatbotConfig,
  ContactParameters,
  FamilleService,
  MediaAsset,
  VitrineExperienceConfig,
} from './types';

function whenIdle(cb: () => void): void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void };
  if (typeof w.requestIdleCallback === 'function') {
    w.requestIdleCallback(cb, { timeout: 3500 });
  } else {
    window.setTimeout(cb, 2200);
  }
}

function RouteFallback() {
  return (
    <div className="min-h-[60vh] grid place-items-center" aria-hidden="true">
      <div className="w-8 h-8 rounded-full border-2 border-[#B01E23] border-t-transparent animate-spin" />
    </div>
  );
}

function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    // « instant » et non « auto » : avec scroll-behavior: smooth en CSS, « auto » suivrait le
    // CSS et chaque navigation défilerait jusqu'en haut au lieu d'y être immédiatement.
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Traçabilité anonyme des visites (hors administration) — fire-and-forget.
    suivreVisite(pathname);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [families, setFamilies] = useState<FamilleService[]>([]);
  const [contact, setContact] = useState<ContactParameters | null>(null);
  const [vitrine, setVitrine] = useState<VitrineExperienceConfig | null>(null);
  const [vitrineMediaMap, setVitrineMediaMap] = useState<Record<string, MediaAsset>>({});
  const [chatbotConfig, setChatbotConfig] = useState<ChatbotConfig | null>(null);
  const [chatbotMounted, setChatbotMounted] = useState(false);

  const loadPublicConfig = useCallback(async () => {
    try {
      const [sRes, pRes, vRes, cRes] = await Promise.all([
        apiFetch<{ families: FamilleService[] }>('/api/services'),
        apiFetch<{ contact: ContactParameters }>('/api/parametres'),
        apiFetch<{ config: VitrineExperienceConfig; mediaMap: Record<string, MediaAsset> }>(
          '/api/vitrine',
        ),
        apiFetch<{ config: ChatbotConfig }>('/api/chatbot'),
      ]);
      setFamilies(sRes.families);
      setContact(pRes.contact);
      setVitrine(vRes.config);
      setVitrineMediaMap(vRes.mediaMap ?? {});
      setChatbotConfig(cRes.config ?? null);
    } catch {
      // Initial fallback handled cleanly by page components
    }
  }, []);

  useEffect(() => {
    loadPublicConfig();
  }, [loadPublicConfig]);

  // Préchauffage des chunks de navigation une fois la page affichée : les visites suivantes
  // ne téléchargent plus rien au moment du clic.
  useEffect(() => {
    whenIdle(() => {
      void import('./pages/ServicesIndexPage');
      void import('./pages/ServiceFamilyPage');
      void import('./pages/SubServiceDetailPage');
      void import('./pages/GalleryPage');
      void import('./pages/ContactPage');
      void import('./pages/BoutiquePage');
      void import('./pages/ServiceOrderPage');
      void import('./pages/AboutPage');
      void import('./pages/LegalPage');
      void import('./pages/NotFoundPage');
    });
    // Le chatbot ne participe pas au premier rendu : il se monte quand le navigateur souffle.
    whenIdle(() => setChatbotMounted(true));
  }, []);

  return (
    <>
      <ScrollHandler />
      {isAdminRoute ? (
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/admin/*"
              element={<AdminDashboardPage onDataChanged={loadPublicConfig} />}
            />
          </Routes>
        </Suspense>
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A]">
          <Header families={families} contact={contact} />
          <div className="flex-1">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route
                  path="/"
                  element={
                    <HomePage
                      families={families}
                      contact={contact}
                      vitrine={vitrine}
                      vitrineMediaMap={vitrineMediaMap}
                    />
                  }
                />
                <Route
                  path="/a-propos"
                  element={<AboutPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} contact={contact} />}
                />
                <Route
                  path="/services"
                  element={
                    <ServicesIndexPage
                      families={families}
                      vitrine={vitrine}
                      vitrineMediaMap={vitrineMediaMap}
                    />
                  }
                />
                <Route
                  path="/services/:familleSlug"
                  element={
                    <ServiceFamilyPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} />
                  }
                />
                <Route
                  path="/services/:familleSlug/:sousServiceSlug"
                  element={
                    <SubServiceDetailPage
                      contact={contact}
                      vitrine={vitrine}
                      vitrineMediaMap={vitrineMediaMap}
                    />
                  }
                />
                <Route path="/boutique" element={<BoutiquePage />} />
                <Route path="/commander-un-service" element={<ServiceOrderPage />} />
                <Route path="/produits" element={<Navigate to="/boutique" replace />} />
                <Route
                  path="/galerie"
                  element={<GalleryPage vitrine={vitrine} vitrineMediaMap={vitrineMediaMap} />}
                />
                <Route
                  path="/contact"
                  element={
                    <ContactPage
                      families={families}
                      contact={contact}
                      vitrine={vitrine}
                      vitrineMediaMap={vitrineMediaMap}
                    />
                  }
                />
                <Route path="/mentions-legales" element={<LegalPage contact={contact} />} />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </div>
          <Footer families={families} contact={contact} />
          <ConsentBanner />
          {chatbotMounted && (
            <Suspense fallback={null}>
              <ConcamChatbot config={chatbotConfig} />
            </Suspense>
          )}
        </div>
      )}
    </>
  );
}
