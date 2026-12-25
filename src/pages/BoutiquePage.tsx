import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { commandeSchema } from '../shared/schemas';
import { prixUnitaireAchat, prixAchatDepart } from '../shared/utils';
import { ResilientImage } from '../components/ConcamMotifs';
import { RevealOnScroll } from '../components/MotionPrimitives';
import type { BoutiqueConfig, Produit } from '../types';

type ModeCommande = 'achat' | 'location';
type ModeFiltre = 'tous' | 'vente' | 'location';
type PrixFiltre = 'tous' | 'moins-100k' | '100k-500k' | '500k-2m' | 'plus-2m';
type Tri = 'position' | 'prix-asc' | 'prix-desc' | 'nom';

/** Formats a price in Guinean francs: "1 850 000 GNF". */
function formatGnf(montant: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(montant)} GNF`;
}

const NOMS_FAMILLES: Record<string, string> = {
  'conseil-en-communication': 'Conseil en communication',
  'objets-publicitaires': 'Objets publicitaires',
  'impression-papier': 'Impression papier',
  'salon-et-evenementiel': 'Forums, séminaires et événementiel',
  'presentoirs-et-affichage': 'Présentoirs et affichage',
  'decoration-numerique': 'Décoration numérique',
  'presse-et-medias': 'Presse et médias',
  'signaletique-entreprise': 'Signalétique d’entreprise',
  'creation-contenu-audiovisuel': 'Création de contenu audiovisuel',
  'services-digitaux': 'Services digitaux',
};

interface ConfirmationCommande {
  reference: string;
  total: number;
  sousTotal: number;
  fraisLivraison: number;
  mode: ModeCommande;
}

export function BoutiquePage() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [config, setConfig] = useState<BoutiqueConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtreMode, setFiltreMode] = useState<ModeFiltre>('tous');
  const [filtreFamille, setFiltreFamille] = useState('toutes');
  const [filtrePrix, setFiltrePrix] = useState<PrixFiltre>('tous');
  const [filtreDispo, setFiltreDispo] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [tri, setTri] = useState<Tri>('position');

  // État du panneau de commande (un seul produit à la fois : la confirmation
  // se fait auprès d'un conseiller, pas de panier électronique).
  const [produitCommande, setProduitCommande] = useState<Produit | null>(null);
  const [mode, setMode] = useState<ModeCommande>('achat');
  const [quantite, setQuantite] = useState(1);
  const [jours, setJours] = useState(2);
  const [zone, setZone] = useState('');
  const [adresse, setAdresse] = useState('');
  const [nomClient, setNomClient] = useState('');
  const [telephone, setTelephone] = useState('');
  const [courriel, setCourriel] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [note, setNote] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationCommande | null>(null);

  useEffect(() => {
    document.title = 'Notre boutique — produits à vendre et à louer | Agence CONCAM';
    apiFetch<{ produits: Produit[]; config: BoutiqueConfig }>('/api/produits')
      .then((res) => {
        setProduits(res.produits ?? []);
        setConfig(res.config ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const zonesLivraison = config?.zones_livraison ?? [];

  /** Prix de référence du produit : départ d'achat, sinon tarif journalier. */
  const prixReference = (produit: Produit): number | null =>
    prixAchatDepart(produit) ?? produit.prix_location_jour_gnf;

  const famillesDisponibles = useMemo(() => {
    const slugs = new Set(produits.map((p) => p.famille_slug).filter(Boolean));
    return [...slugs].sort();
  }, [produits]);

  const produitsFiltres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    let liste = produits.filter((p) => {
      if (filtreMode === 'vente' && !p.vente_active) return false;
      if (filtreMode === 'location' && !p.location_active) return false;
      if (filtreFamille !== 'toutes' && p.famille_slug !== filtreFamille) return false;
      if (filtreDispo && !p.disponible) return false;
      if (q && !(`${p.nom} ${p.description}`.toLowerCase().includes(q))) return false;
      if (filtrePrix !== 'tous') {
        const prix = prixReference(p);
        if (prix === null) return false;
        if (filtrePrix === 'moins-100k' && prix >= 100000) return false;
        if (filtrePrix === '100k-500k' && (prix < 100000 || prix > 500000)) return false;
        if (filtrePrix === '500k-2m' && (prix < 500000 || prix > 2000000)) return false;
        if (filtrePrix === 'plus-2m' && prix <= 2000000) return false;
      }
      return true;
    });
    if (tri === 'prix-asc') {
      liste = [...liste].sort(
        (a, b) => (prixReference(a) ?? Number.MAX_SAFE_INTEGER) - (prixReference(b) ?? Number.MAX_SAFE_INTEGER),
      );
    } else if (tri === 'prix-desc') {
      liste = [...liste].sort(
        (a, b) => (prixReference(b) ?? -1) - (prixReference(a) ?? -1),
      );
    } else if (tri === 'nom') {
      liste = [...liste].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    }
    return liste;
  }, [produits, filtreMode, filtreFamille, filtrePrix, filtreDispo, recherche, tri]);

  const filtresActifs =
    filtreMode !== 'tous' ||
    filtreFamille !== 'toutes' ||
    filtrePrix !== 'tous' ||
    filtreDispo ||
    recherche.trim() !== '' ||
    tri !== 'position';

  const reinitialiserFiltres = () => {
    setFiltreMode('tous');
    setFiltreFamille('toutes');
    setFiltrePrix('tous');
    setFiltreDispo(false);
    setRecherche('');
    setTri('position');
  };

  const produitActif = produitCommande;
  const prixUnitaire = produitActif
    ? (mode === 'achat'
        ? prixUnitaireAchat(produitActif, quantite) ?? 0
        : produitActif.prix_location_jour_gnf ?? 0)
    : 0;
  const multiplicite = mode === 'achat' ? quantite : jours;
  const paliers = mode === 'achat' && produitActif ? [...produitActif.tarifs].sort((a, b) => a.min - b.min) : [];
  const palierActif = paliers.find((p) => quantite >= p.min && (p.max === null || quantite <= p.max));
  const sousTotal = prixUnitaire * multiplicite;
  const zoneChoisie = zonesLivraison.find((z) => z.nom === zone) ?? null;
  const fraisLivraison = zoneChoisie?.tarif_gnf ?? 0;
  const total = sousTotal + fraisLivraison;

  const ouvrirCommande = (produit: Produit, m: ModeCommande) => {
    setProduitCommande(produit);
    setMode(m);
    setQuantite(1);
    setJours(2);
    setZone('');
    setAdresse('');
    setNomClient('');
    setTelephone('');
    setCourriel('');
    setOrganisation('');
    setNote('');
    setErreur('');
    setConfirmation(null);
  };

  const fermerCommande = () => {
    setProduitCommande(null);
    setConfirmation(null);
    setErreur('');
  };

  const soumettreCommande = async (e: FormEvent) => {
    e.preventDefault();
    if (!produitActif) return;
    setErreur('');
    const charge = {
      type: mode,
      produit_id: produitActif.id,
      ...(mode === 'achat' ? { quantite } : { jours }),
      zone_livraison: zone,
      adresse_livraison: adresse,
      nom_client: nomClient,
      telephone,
      courriel,
      organisation,
      note,
    };
    const parsed = commandeSchema.safeParse(charge);
    if (!parsed.success) {
      setErreur(parsed.error.issues[0]?.message ?? 'Formulaire invalide.');
      return;
    }
    setEnCours(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        reference: string;
        total: number;
        sous_total: number;
        frais_livraison: number;
      }>('/api/commandes', { method: 'POST', body: JSON.stringify(parsed.data) });
      setConfirmation({
        reference: res.reference,
        total: res.total,
        sousTotal: res.sous_total,
        fraisLivraison: res.frais_livraison,
        mode,
      });
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'La commande n’a pas pu être transmise.');
    } finally {
      setEnCours(false);
    }
  };

  const chipsMode: Array<{ id: ModeFiltre; label: string; compte: number }> = [
    { id: 'tous', label: 'Tous les produits', compte: produits.length },
    { id: 'vente', label: 'À vendre', compte: produits.filter((p) => p.vente_active).length },
    { id: 'location', label: 'À louer (journalier)', compte: produits.filter((p) => p.location_active).length },
  ];

  return (
    <div>
      {/* Hero sobre de la boutique */}
      <section className="relative bg-[#1A1A1A] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4">
            <Store className="w-3.5 h-3.5" strokeWidth={1.5} />
            Boutique CONCAM
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}
          >
            Notre boutique
          </h1>
          <p className="mt-2 font-display text-lg sm:text-xl font-semibold text-white/90">
            Produits à vendre et à louer
          </p>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-3xl leading-relaxed">
            Le matériel de communication CONCAM est disponible à l’achat ou en location journalière :
            roll-ups, oriflammes, barnums, comptoirs, photocalls, stands et objets publicitaires.
            Livraison partout en Guinée, installation par nos équipes pour les locations.{' '}
            <strong className="font-semibold text-white">Les produits vendus sont livrés vierges</strong>{' '}
            (sans marquage, sans logo), prêts à recevoir votre identité — le marquage est réalisé
            par nos ateliers sur simple demande.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 text-xs text-white/70 border border-white/20 rounded-md px-3 py-2">
            <Truck className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>
              Zones de livraison :{' '}
              {zonesLivraison.length > 0
                ? zonesLivraison.map((z) => `${z.nom} (${formatGnf(z.tarif_gnf)})`).join(' · ')
                : 'chargement…'}
            </span>
          </div>
        </div>
      </section>

      {/* Filtres professionnels épinglés */}
      <section className="bg-[#F4F3F3]/95 backdrop-blur-sm border-b border-black/8 sticky top-16 z-30 shadow-[0_6px_18px_-12px_rgba(26,26,26,0.25)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#1A1A1A]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher un produit (nom, description)…"
                aria-label="Rechercher un produit"
                className="w-full rounded-md border border-black/15 pl-9 pr-3 py-2.5 text-sm bg-white focus-visible:outline-2 focus-visible:outline-[#B01E23]"
              />
            </label>
            <select
              value={filtreFamille}
              onChange={(e) => setFiltreFamille(e.target.value)}
              aria-label="Filtrer par famille de services"
              className="rounded-md border border-black/15 px-3 py-2.5 text-sm bg-white focus-visible:outline-2 focus-visible:outline-[#B01E23]"
            >
              <option value="toutes">Toutes les familles</option>
              {famillesDisponibles.map((slug) => (
                <option key={slug} value={slug}>
                  {NOMS_FAMILLES[slug] ?? slug}
                </option>
              ))}
            </select>
            <select
              value={filtrePrix}
              onChange={(e) => setFiltrePrix(e.target.value as PrixFiltre)}
              aria-label="Filtrer par prix"
              className="rounded-md border border-black/15 px-3 py-2.5 text-sm bg-white focus-visible:outline-2 focus-visible:outline-[#B01E23]"
            >
              <option value="tous">Tous les prix</option>
              <option value="moins-100k">Moins de 100 000 GNF</option>
              <option value="100k-500k">100 000 – 500 000 GNF</option>
              <option value="500k-2m">500 000 – 2 000 000 GNF</option>
              <option value="plus-2m">Plus de 2 000 000 GNF</option>
            </select>
            <select
              value={tri}
              onChange={(e) => setTri(e.target.value as Tri)}
              aria-label="Trier les produits"
              className="rounded-md border border-black/15 px-3 py-2.5 text-sm bg-white focus-visible:outline-2 focus-visible:outline-[#B01E23]"
            >
              <option value="position">Trier : sélection de l’agence</option>
              <option value="prix-asc">Trier : prix croissant</option>
              <option value="prix-desc">Trier : prix décroissant</option>
              <option value="nom">Trier : nom (A → Z)</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {chipsMode.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFiltreMode(chip.id)}
                className={`px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                  filtreMode === chip.id
                    ? 'bg-[#B01E23] text-white border-[#B01E23]'
                    : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
                }`}
              >
                {chip.label} ({chip.compte})
              </button>
            ))}
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold bg-white border border-black/10 cursor-pointer">
              <input
                type="checkbox"
                checked={filtreDispo}
                onChange={(e) => setFiltreDispo(e.target.checked)}
                className="w-4 h-4 accent-[#B01E23]"
              />
              Disponibles seulement
            </label>
            {filtresActifs && (
              <button
                type="button"
                onClick={reinitialiserFiltres}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold text-[#1A1A1A] bg-white border border-black/10 hover:border-[#B01E23] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                Réinitialiser
              </button>
            )}
            <span className="ml-auto text-xs font-semibold text-[#1A1A1A]/60 tabular-nums">
              {produitsFiltres.length} produit{produitsFiltres.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </section>

      {/* Grille boutique */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-black/8 overflow-hidden">
                  <div className="aspect-[4/3] bg-[#F4F3F3] animate-pulse" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 w-2/3 bg-[#F4F3F3] rounded animate-pulse" />
                    <div className="h-3 w-full bg-[#F4F3F3] rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : produitsFiltres.length === 0 ? (
            <div className="text-center py-16 rounded-2xl bg-[#F4F3F3] border border-black/8">
              <Search className="w-10 h-10 text-[#1A1A1A]/30 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-display text-lg font-bold text-[#1A1A1A]">
                Aucun produit ne correspond à votre recherche
              </p>
              <button
                type="button"
                onClick={reinitialiserFiltres}
                className="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-[#B01E23] rounded-md cursor-pointer"
              >
                Afficher toute la boutique
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {produitsFiltres.map((produit, idx) => (
                <RevealOnScroll
                  key={produit.id}
                  delay={(idx % 3) * 0.05}
                  className={`group relative flex flex-col rounded-xl border border-black/10 bg-white overflow-hidden card-lift ${
                    produit.disponible ? '' : 'opacity-80'
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F3F3]">
                    <ResilientImage
                      src={produit.media?.url}
                      alt={produit.media?.texte_alternatif || produit.nom}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                      {produit.vente_active && (
                        <span className="rounded bg-white/95 px-2 py-1 text-[10px] font-bold text-[#1A1A1A] border border-black/10">
                          Vente · {prixAchatDepart(produit) !== null ? `à partir de ${formatGnf(prixAchatDepart(produit)!)}` : 'sur devis'}
                        </span>
                      )}
                      {produit.location_active && (
                        <span className="rounded bg-[#B01E23] px-2 py-1 text-[10px] font-bold text-white">
                          Location · {produit.prix_location_jour_gnf !== null ? `${formatGnf(produit.prix_location_jour_gnf)}/j` : 'sur devis'}
                        </span>
                      )}
                      {produit.vierge && (
                        <span className="rounded bg-[#F2E9D5] px-2 py-1 text-[10px] font-bold text-[#1A1A1A] border border-black/10">
                          Vierge · prêt à marquer
                        </span>
                      )}
                      {!produit.disponible && (
                        <span className="rounded bg-[#1A1A1A] px-2 py-1 text-[10px] font-bold text-white">
                          Rupture de stock
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h2 className="font-display text-base font-bold text-[#1A1A1A] leading-snug">
                      {produit.nom}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#1A1A1A]/70 leading-relaxed line-clamp-3 flex-1">
                      {produit.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-black/8 flex flex-wrap gap-2">
                      {produit.vente_active && (
                        <button
                          type="button"
                          onClick={() => ouvrirCommande(produit, 'achat')}
                          disabled={!produit.disponible}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Acheter
                        </button>
                      )}
                      {produit.location_active && (
                        <button
                          type="button"
                          onClick={() => ouvrirCommande(produit, 'location')}
                          disabled={!produit.disponible}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Louer / jour
                        </button>
                      )}
                      {!produit.vente_active && !produit.location_active && (
                        <span className="text-xs text-[#1A1A1A]/50 py-2">Produit indisponible</span>
                      )}
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          )}

          {/* Appel devis sur mesure */}
          <div className="mt-14 rounded-2xl bg-[#F4F3F3] border border-black/10 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1A1A1A]">
                Besoin d’un produit personnalisé ?
              </h2>
              <p className="mt-1.5 text-sm text-[#1A1A1A]/75">
                Nos conseillers de Kaloum chiffrent votre projet avec la personnalisation de votre marque, en achat comme en location.
              </p>
            </div>
            <a
              href="/contact?intent=devis&sujet=Demande%20de%20produit%20personnalisé%20(boutique)"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md whitespace-nowrap shrink-0"
            >
              <span>Demander un devis</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </section>

      {/* Panneau de commande */}
      {produitActif && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Commander ${produitActif.nom}`}
          className="fixed inset-0 z-50 bg-black/70 overflow-y-auto p-4 sm:p-8 flex items-start sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) fermerCommande();
          }}
        >
          <div className="relative w-full max-w-3xl rounded-2xl bg-white overflow-hidden shadow-2xl anim-fade-up">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#B01E23] via-[#1878C0] to-[#F07800]" aria-hidden="true" />
            <div className="px-5 sm:px-7 py-4 flex items-center justify-between border-b border-black/10">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                {confirmation ? 'Commande enregistrée' : `Commander : ${produitActif.nom}`}
              </h2>
              <button
                type="button"
                onClick={fermerCommande}
                aria-label="Fermer"
                className="w-9 h-9 rounded-md hover:bg-[#F4F3F3] inline-flex items-center justify-center text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {confirmation ? (
              <div className="px-6 sm:px-8 py-10 text-center">
                <div className="w-14 h-14 rounded-full bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
                </div>
                <p className="font-display text-xl font-bold text-[#1A1A1A]">Merci, votre commande est enregistrée !</p>
                <p className="mt-2 text-sm text-[#1A1A1A]/75 max-w-md mx-auto">
                  Référence <strong className="font-mono-tabular">{confirmation.reference}</strong> — nos conseillers
                  vous contactent sous 24 heures ouvrées pour confirmer la {confirmation.mode === 'achat' ? 'commande' : 'location'},
                  la livraison{confirmation.mode === 'location' ? ' et l’installation' : ''}.
                </p>
                <div className="mt-6 mx-auto max-w-xs rounded-xl bg-[#F4F3F3] border border-black/10 p-4 text-sm text-left space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span className="font-semibold">{formatGnf(confirmation.sousTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Livraison</span>
                    <span className="font-semibold">{formatGnf(confirmation.fraisLivraison)}</span>
                  </div>
                  <div className="flex justify-between border-t border-black/10 pt-1.5 font-bold text-[#B01E23]">
                    <span>Total</span>
                    <span>{formatGnf(confirmation.total)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fermerCommande}
                  className="mt-7 px-6 py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
                >
                  Continuer la visite
                </button>
              </div>
            ) : (
              <form onSubmit={soumettreCommande} className="grid grid-cols-1 md:grid-cols-12 gap-0">
                {/* Récapitulatif produit */}
                <div className="md:col-span-5 bg-[#F4F3F3] p-5 sm:p-6 border-b md:border-b-0 md:border-r border-black/10">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-white border border-black/10 mb-4">
                    <ResilientImage
                      src={produitActif.media?.url}
                      alt={produitActif.media?.texte_alternatif || produitActif.nom}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <button
                      type="button"
                      onClick={() => produitActif.vente_active && setMode('achat')}
                      disabled={!produitActif.vente_active}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                        mode === 'achat'
                          ? 'bg-[#B01E23] text-white'
                          : 'bg-white text-[#1A1A1A] border border-black/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                      }`}
                    >
                      Achat
                    </button>
                    <button
                      type="button"
                      onClick={() => produitActif.location_active && setMode('location')}
                      disabled={!produitActif.location_active}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                        mode === 'location'
                          ? 'bg-[#1A1A1A] text-white'
                          : 'bg-white text-[#1A1A1A] border border-black/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                      }`}
                    >
                      Location / jour
                    </button>
                  </div>
                  {paliers.length > 0 && (
                    <div className="mb-3 rounded-lg border border-black/10 bg-white overflow-hidden">
                      <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/60 bg-[#F4F3F3]">
                        Grille dégressive — plus vous prenez, moins ça coûte
                      </p>
                      <table className="w-full text-xs tabular-nums">
                        <tbody>
                          {paliers.map((palier, i) => {
                            const actif = palierActif && palierActif.min === palier.min && palierActif.max === palier.max;
                            const borne = palier.max === null ? `≥ ${palier.min}` : `${palier.min} – ${palier.max}`;
                            return (
                              <tr key={`${palier.min}-${i}`} className={actif ? 'bg-[#B01E23]/10' : ''}>
                                <td className={`px-3 py-1.5 font-semibold ${actif ? 'text-[#B01E23]' : 'text-[#1A1A1A]/75'}`}>
                                  {borne} unité{palier.min > 1 ? 's' : ''}
                                </td>
                                <td className={`px-3 py-1.5 text-right font-bold ${actif ? 'text-[#B01E23]' : 'text-[#1A1A1A]'}`}>
                                  {formatGnf(palier.prix)} / unité
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="text-sm space-y-1 tabular-nums text-[#1A1A1A]/85">
                    <p className="flex justify-between">
                      <span>{mode === 'achat' ? 'Prix unitaire (dégressif)' : 'Tarif journalier'}</span>
                      <span className="font-semibold">{formatGnf(prixUnitaire)}</span>
                    </p>
                    <p className="flex justify-between">
                      <span>{mode === 'achat' ? 'Quantité' : 'Nombre de jours'}</span>
                      <span className="font-semibold">{multiplicite}</span>
                    </p>
                    <p className="flex justify-between border-t border-black/10 pt-1">
                      <span>Sous-total</span>
                      <span className="font-bold">{formatGnf(sousTotal)}</span>
                    </p>
                  </div>
                </div>

                {/* Formulaire */}
                <div className="md:col-span-7 p-5 sm:p-6 space-y-3.5">
                  {/* Quantité / jours */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60 w-28 shrink-0">
                      {mode === 'achat' ? 'Quantité' : 'Jours de location'}
                    </span>
                    <div className="inline-flex items-center rounded-md border border-black/15 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => (mode === 'achat' ? setQuantite((q) => Math.max(1, q - 1)) : setJours((j) => Math.max(1, j - 1)))}
                        aria-label={mode === 'achat' ? 'Réduire la quantité' : 'Réduire la durée'}
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F4F3F3] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <span className="w-12 text-center font-mono-tabular font-bold text-sm">{multiplicite}</span>
                      <button
                        type="button"
                        onClick={() => (mode === 'achat' ? setQuantite((q) => Math.min(999, q + 1)) : setJours((j) => Math.min(90, j + 1)))}
                        aria-label={mode === 'achat' ? 'Augmenter la quantité' : 'Augmenter la durée'}
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F4F3F3] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Zone de livraison</span>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      required
                      className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23] bg-white"
                    >
                      <option value="">Choisir une zone…</option>
                      {zonesLivraison.map((z) => (
                        <option key={z.nom} value={z.nom}>
                          {z.nom} — livraison {formatGnf(z.tarif_gnf)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                      Adresse de livraison {mode === 'location' ? '(installation incluse)' : ''}
                    </span>
                    <textarea
                      value={adresse}
                      onChange={(e) => setAdresse(e.target.value)}
                      required
                      rows={2}
                      placeholder="Quartier, rue, repère…"
                      className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Nom complet *</span>
                      <input
                        type="text"
                        value={nomClient}
                        onChange={(e) => setNomClient(e.target.value)}
                        required
                        className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Téléphone *</span>
                      <input
                        type="tel"
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        required
                        className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Courriel *</span>
                      <input
                        type="email"
                        value={courriel}
                        onChange={(e) => setCourriel(e.target.value)}
                        required
                        className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Organisation</span>
                      <input
                        type="text"
                        value={organisation}
                        onChange={(e) => setOrganisation(e.target.value)}
                        className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Précisions (facultatif)</span>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      placeholder="Personnalisation souhaitée, dates d’événement, contraintes…"
                      className="mt-1 w-full rounded-md border border-black/15 px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23]"
                    />
                  </label>

                  {/* Total + envoi */}
                  <div className="pt-1 flex items-center justify-between gap-4">
                    <div className="text-sm">
                      <span className="text-[#1A1A1A]/60">Total à régler </span>
                      <span className="font-display text-lg font-extrabold text-[#B01E23] tabular-nums">
                        {formatGnf(total)}
                      </span>
                      <span className="block text-[11px] text-[#1A1A1A]/55">
                        sous-total {formatGnf(sousTotal)} + livraison {formatGnf(fraisLivraison)}
                      </span>
                    </div>
                    <button
                      type="submit"
                      disabled={enCours}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {enCours ? 'Envoi…' : mode === 'achat' ? 'Commander l’achat' : 'Commander la location'}
                    </button>
                  </div>
                  {erreur && (
                    <p className="text-xs font-semibold text-[#B01E23]" role="alert">
                      {erreur}
                    </p>
                  )}
                  <p className="text-[11px] text-[#1A1A1A]/55 leading-relaxed">
                    Aucun paiement en ligne : nos conseillers vous contactent pour confirmer la commande, le paiement
                    et le calendrier de livraison{mode === 'location' ? ' et d’installation' : ''}.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
