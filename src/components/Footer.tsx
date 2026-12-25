import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ExternalLink, MessageCircle } from 'lucide-react';
import { ConcamLogo, MotifsCornerBas } from './ConcamMotifs';
import { SocialLinks } from './SocialLinks';
import type { ContactParameters, FamilleService } from '../types';

export function Footer({
  families,
  contact,
}: {
  families: FamilleService[];
  contact: ContactParameters | null;
}) {
  const phones = contact?.telephones ?? ['+224 622 85 70 35', '+224 620 42 87 29', '+224 628 20 98 66'];
  const emails = contact?.courriels ?? ['agenceconcam@gmail.com', 'agenceconcam2@gmail.com'];
  const whatsappClean = (contact?.whatsapp_numero ?? '+224622857035').replace(/[^0-9]/g, '');

  return (
    <footer className="relative overflow-hidden bg-[#1A1A1A] text-white">
      {/* Filet multicolore officiel : rouge principal, bleu et orange en écho */}
      <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-[#B01E23] via-[#1878C0] to-[#F07800]" />
      {/* Barre rouge pleine largeur issue des affiches officielles (§3.2 & §4.2) */}
      <div className="relative bg-[#B01E23] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-display text-sm sm:text-base font-bold tracking-tight text-center sm:text-left">
            CONCAM SARL — Agence de communication 360° · Pour une communication bien orchestrée
          </p>
          <Link
            to="/contact?intent=devis"
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold bg-white text-[#B01E23] hover:bg-[#F4F3F3] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Demander un devis
          </Link>
        </div>
      </div>
      {/* Motifs géométriques officiels CONCAM (extraction du bandeau), en filigrane discret */}
      <MotifsCornerBas className="hidden lg:block absolute right-0 bottom-0 h-72 w-auto opacity-15 pointer-events-none select-none" />

      {/* 4 colonnes structurées (§4.2) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Colonne 1 : Services */}
        <div>
          <ConcamLogo variant="inverse" className="mb-5" />
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/90 mb-3 tabular-nums">
            Nos {families.length} familles de services
          </h3>
          <ul className="space-y-2 text-sm text-white/75">
            {families.map((fam) => (
              <li key={fam.id}>
                <Link to={`/services/${fam.slug}`} className="hover:text-white transition-colors">
                  {fam.nom}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Colonne 2 : Informations pratiques */}
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/90 mb-4">
            Informations pratiques
          </h3>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#B01E23] shrink-0 mt-1" strokeWidth={1.5} />
              <span>
                {contact?.adresse ??
                  'Carrefour Mvan, Kaloum, Conakry — Guinée'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#B01E23] shrink-0 mt-1" strokeWidth={1.5} />
              <div className="space-y-1">
                {phones.map((tel) => (
                  <a
                    key={tel}
                    href={`tel:${tel.replace(/\s+/g, '')}`}
                    className="block hover:text-white tabular-nums"
                  >
                    {tel}
                  </a>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#B01E23] shrink-0 mt-1" strokeWidth={1.5} />
              <div className="space-y-1">
                {emails.map((mail) => (
                  <a key={mail} href={`mailto:${mail}`} className="block hover:text-white">
                    {mail}
                  </a>
                ))}
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#B01E23] shrink-0 mt-1" strokeWidth={1.5} />
              <div className="text-xs leading-relaxed">
                <p>Lun – Jeu : {contact?.horaires_lundi_jeudi ?? '08h00 – 13h00 et 14h00 – 17h00'}</p>
                <p>Vendredi : {contact?.horaires_vendredi ?? '08h00 – 13h00 et 14h00 – 16h00'}</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Colonne 3 : Liens rapides */}
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/90 mb-4">
            Liens rapides
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Accueil
              </Link>
            </li>
            <li>
              <Link to="/a-propos" className="hover:text-white transition-colors">
                À propos & Magazine Réussite
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-white transition-colors tabular-nums">
                Catalogue des {families.reduce((acc, f) => acc + (f.sous_services_count ?? 0), 0)} solutions
              </Link>
            </li>
            <li>
              <Link to="/produits" className="hover:text-white transition-colors">
                Boutique — produits à vendre et à louer
              </Link>
            </li>
            <li>
              <Link to="/galerie" className="hover:text-white transition-colors">
                Galerie de réalisations
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact & Demande de devis
              </Link>
            </li>
            <li>
              <Link to="/mentions-legales" className="hover:text-white transition-colors">
                Mentions légales & Confidentialité
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-white transition-colors text-white/60">
                Administration CONCAM
              </Link>
            </li>
          </ul>
        </div>

        {/* Colonne 4 : Réseaux sociaux & Contact direct */}
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/90 mb-4">
            Réseaux & Contact direct
          </h3>
          <p className="text-sm text-white/75 mb-5 leading-relaxed">
            Échangez en direct avec nos conseillers commerciaux à Kaloum pour vos projets d’impression et de marquage.
          </p>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50 mb-3">
            Suivez-nous
          </p>
          <SocialLinks contact={contact} variant="clair" taille="lg" className="mb-5" />
          <div className="space-y-3">
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#B01E23]" strokeWidth={1.5} />
              <span>Écrire sur WhatsApp</span>
            </a>
            <a
              href={contact?.facebook_url ?? 'https://www.facebook.com/Agenceconcam'}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-white/20 hover:border-white/40 text-sm font-medium text-white transition-colors"
            >
              <span>Facebook Agenceconcam</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>

      {/* Copyright légal */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} CONCAM SARL — Agence de communication 360°, Kaloum, Conakry. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <Link to="/mentions-legales" className="hover:text-white">
              Mentions légales
            </Link>
            <Link to="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Plan du site
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
