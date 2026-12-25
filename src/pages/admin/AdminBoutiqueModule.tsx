import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  FileDown,
  FileUp,
  Package,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { slugify } from '../../shared/utils';
import { ResilientImage } from '../../components/ConcamMotifs';
import type { BoutiqueConfig, Commande, CommandeStatut, Produit } from '../../types';

const STATUTS: Array<{ id: CommandeStatut; label: string; classe: string }> = [
  { id: 'nouvelle', label: 'Nouvelle', classe: 'bg-[#1878C0]/10 text-[#1878C0]' },
  { id: 'confirmee', label: 'Confirmée', classe: 'bg-[#F07800]/15 text-[#8A4A00]' },
  { id: 'livree', label: 'Livrée', classe: 'bg-green-100 text-green-700' },
  { id: 'annulee', label: 'Annulée', classe: 'bg-black/10 text-[#1A1A1A]/70' },
];

const FAMILIES_BOUTIQUE = [
  'objets-publicitaires',
  'impression-papier',
  'salon-et-evenementiel',
  'presentoirs-et-affichage',
  'decoration-numerique',
  'presse-et-medias',
  'signaletique-entreprise',
];

const formatGnf = (montant: number | null | undefined): string =>
  montant === null || montant === undefined
    ? '—'
    : `${new Intl.NumberFormat('fr-FR').format(montant)} GNF`;

interface PalierForm {
  min: string;
  max: string;
  prix: string;
}

interface FormulaireProduit {
  nom: string;
  slug: string;
  description: string;
  famille_slug: string;
  media_id: string | null;
  prix_achat_gnf: string;
  prix_location_jour_gnf: string;
  vente_active: boolean;
  location_active: boolean;
  vierge: boolean;
  disponible: boolean;
  paliers: PalierForm[];
  position: string;
  publie: boolean;
}

const FORMULAIRE_VIDE: FormulaireProduit = {
  nom: '',
  slug: '',
  description: '',
  famille_slug: 'objets-publicitaires',
  media_id: null,
  prix_achat_gnf: '',
  prix_location_jour_gnf: '',
  vente_active: true,
  location_active: false,
  vierge: false,
  disponible: true,
  paliers: [],
  position: '',
  publie: true,
};

export function AdminBoutiqueModule({ onDataChanged }: { onDataChanged: () => void }) {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [config, setConfig] = useState<BoutiqueConfig | null>(null);
  const [medias, setMedias] = useState<Array<{ id: string; nom_fichier: string; url: string; type: string }>>([]);
  const [chargement, setChargement] = useState(true);
  const [notice, setNotice] = useState('');
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [importEnCours, setImportEnCours] = useState(false);
  const [resultatImport, setResultatImport] = useState<{
    lignes_lues: number;
    produits_mis_a_jour: Array<{ slug: string; paliers: number }>;
    erreurs: string[];
  } | null>(null);

  // Formulaire produit : null = liste fermée à l'édition
  const [editionId, setEditionId] = useState<string | null>(null);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [form, setForm] = useState<FormulaireProduit>(FORMULAIRE_VIDE);

  const charger = async () => {
    setChargement(true);
    try {
      const [pRes, cRes, cfgRes, mRes] = await Promise.all([
        apiFetch<{ produits: Produit[] }>('/api/admin/produits'),
        apiFetch<{ commandes: Commande[] }>('/api/admin/commandes'),
        apiFetch<{ config: BoutiqueConfig }>('/api/admin/boutique-config'),
        apiFetch<{ medias: Array<{ id: string; nom_fichier: string; url: string; type: string }> }>(
          '/api/admin/medias',
        ),
      ]);
      setProduits(pRes.produits ?? []);
      setCommandes(cRes.commandes ?? []);
      setConfig(cfgRes.config ?? null);
      setMedias((mRes.medias ?? []).filter((m) => m.type === 'image'));
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const mediaParId = useMemo(() => {
    const map: Record<string, { id: string; nom_fichier: string; url: string; type: string }> = {};
    for (const m of medias) map[m.id] = m;
    return map;
  }, [medias]);

  const ecrireNotice = (message: string) => {
    setNotice(message);
    setErreur('');
    window.setTimeout(() => setNotice(''), 3500);
  };

  const ouvrirCreation = () => {
    setEditionId(null);
    setForm(FORMULAIRE_VIDE);
    setFormulaireOuvert(true);
  };

  const ouvrirEdition = (produit: Produit) => {
    setEditionId(produit.id);
    setForm({
      nom: produit.nom,
      slug: produit.slug,
      description: produit.description,
      famille_slug: produit.famille_slug || 'objets-publicitaires',
      media_id: produit.media?.id ?? null,
      prix_achat_gnf: produit.prix_achat_gnf === null || produit.prix_achat_gnf === undefined ? '' : String(produit.prix_achat_gnf),
      prix_location_jour_gnf:
        produit.prix_location_jour_gnf === null || produit.prix_location_jour_gnf === undefined
          ? ''
          : String(produit.prix_location_jour_gnf),
      vente_active: produit.vente_active,
      location_active: produit.location_active,
      vierge: produit.vierge,
      disponible: produit.disponible,
      paliers: (produit.tarifs ?? []).map((t) => ({
        min: String(t.min),
        max: t.max === null ? '' : String(t.max),
        prix: String(t.prix),
      })),
      position: String(produit.position),
      publie: produit.publie ?? true,
    });
    setFormulaireOuvert(true);
  };

  const enregistrerProduit = async (e: FormEvent) => {
    e.preventDefault();
    setErreur('');
    setEnCours(true);
    try {
      const paliers = form.paliers
        .map((p) => ({
          min: Number(p.min.replace(/\s/g, '')),
          max: p.max.trim() === '' ? null : Number(p.max.replace(/\s/g, '')),
          prix: Number(p.prix.replace(/\s/g, '')),
        }))
        .filter((p) => Number.isFinite(p.min) && p.min >= 1 && Number.isFinite(p.prix) && p.prix >= 0)
        .sort((a, b) => a.min - b.min);
      const charge: Record<string, unknown> = {
        slug: form.slug || slugify(form.nom),
        nom: form.nom,
        description: form.description,
        famille_slug: form.famille_slug,
        media_id: form.media_id,
        prix_achat_gnf: form.prix_achat_gnf.trim() === '' ? null : Number(form.prix_achat_gnf.replace(/\s/g, '')),
        prix_location_jour_gnf:
          form.prix_location_jour_gnf.trim() === '' ? null : Number(form.prix_location_jour_gnf.replace(/\s/g, '')),
        vente_active: form.vente_active,
        location_active: form.location_active,
        vierge: form.vierge,
        disponible: form.disponible,
        tarifs: paliers.length > 0 ? paliers : null,
        publie: form.publie,
      };
      if (form.position.trim() !== '') charge.position = Number(form.position);
      if (editionId) {
        await apiFetch(`/api/admin/produits/${editionId}`, { method: 'PATCH', body: JSON.stringify(charge) });
        ecrireNotice('Produit mis à jour.');
      } else {
        await apiFetch('/api/admin/produits', { method: 'POST', body: JSON.stringify(charge) });
        ecrireNotice('Produit créé.');
      }
      setFormulaireOuvert(false);
      setEditionId(null);
      await charger();
      onDataChanged();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const supprimerProduit = async (produit: Produit) => {
    if (!window.confirm(`Supprimer le produit « ${produit.nom} » ?`)) return;
    try {
      await apiFetch(`/api/admin/produits/${produit.id}`, { method: 'DELETE' });
      ecrireNotice('Produit supprimé.');
      await charger();
      onDataChanged();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Suppression impossible.');
    }
  };

  const changerStatut = async (commande: Commande, statut: CommandeStatut) => {
    try {
      await apiFetch(`/api/admin/commandes/${commande.id}`, { method: 'PATCH', body: JSON.stringify({ statut }) });
      setCommandes((prev) => prev.map((c) => (c.id === commande.id ? { ...c, statut } : c)));
      ecrireNotice(`Commande ${commande.reference} → ${statut}.`);
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Mise à jour impossible.');
    }
  };

  // --- Livraison : zones modifiables ---
  const majZone = (idx: number, champ: 'nom' | 'tarif_gnf', valeur: string) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const zones = prev.zones_livraison.map((z, i) =>
        i === idx ? { ...z, ...(champ === 'nom' ? { nom: valeur } : { tarif_gnf: Number(valeur.replace(/\s/g, '')) || 0 }) } : z,
      );
      return { ...prev, zones_livraison: zones };
    });
  };

  const ajouterZone = () => {
    setConfig((prev) =>
      prev ? { ...prev, zones_livraison: [...prev.zones_livraison, { nom: 'Nouvelle zone', tarif_gnf: 0 }] } : prev,
    );
  };

  const retirerZone = (idx: number) => {
    setConfig((prev) =>
      prev && prev.zones_livraison.length > 1
        ? { ...prev, zones_livraison: prev.zones_livraison.filter((_, i) => i !== idx) }
        : prev,
    );
  };

  const enregistrerLivraison = async () => {
    if (!config) return;
    setErreur('');
    setEnCours(true);
    try {
      const res = await apiFetch<{ config: BoutiqueConfig }>('/api/admin/boutique-config', {
        method: 'PATCH',
        body: JSON.stringify(config),
      });
      setConfig(res.config);
      ecrireNotice('Zones de livraison enregistrées.');
      onDataChanged();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Enregistrement impossible.');
    } finally {
      setEnCours(false);
    }
  };

  /** Génère un CSV prérempli (un palier par ligne) depuis le catalogue courant. */
  const exporterModeleCsv = () => {
    const lignes: string[] = ['slug;quantite_min;quantite_max;prix_achat_gnf;prix_location_jour_gnf'];
    for (const produit of produits) {
      const loc =
        produit.prix_location_jour_gnf === null || produit.prix_location_jour_gnf === undefined
          ? ''
          : String(produit.prix_location_jour_gnf);
      if (produit.tarifs && produit.tarifs.length > 0) {
        produit.tarifs.forEach((palier, i) => {
          lignes.push(
            [
              produit.slug,
              palier.min,
              palier.max === null ? '' : palier.max,
              palier.prix,
              i === 0 ? loc : '',
            ].join(';'),
          );
        });
      } else if (produit.prix_achat_gnf !== null && produit.prix_achat_gnf !== undefined) {
        lignes.push([produit.slug, 1, '', produit.prix_achat_gnf, loc].join(';'));
      } else if (loc !== '') {
        lignes.push([produit.slug, 1, '', '', loc].join(';'));
      }
    }
    const blob = new Blob(['\uFEFF' + lignes.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement('a');
    lien.href = url;
    lien.download = 'grille-tarifs-concam.csv';
    lien.click();
    URL.revokeObjectURL(url);
    ecrireNotice('Modèle CSV téléchargé — complétez les paliers puis importez-le.');
  };

  const importerCsv = async (fichier: File | null) => {
    if (!fichier) return;
    setImportEnCours(true);
    setErreur('');
    setResultatImport(null);
    try {
      const donnees = new FormData();
      donnees.append('fichier', fichier);
      const res = await apiFetch<{
        lignes_lues: number;
        produits_mis_a_jour: Array<{ slug: string; paliers: number }>;
        erreurs: string[];
      }>('/api/admin/boutique/import-tarifs', { method: 'POST', body: donnees });
      setResultatImport(res);
      ecrireNotice(`Import terminé : ${res.produits_mis_a_jour.length} produit(s) mis à jour.`);
      await charger();
      onDataChanged();
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Import impossible.');
    } finally {
      setImportEnCours(false);
    }
  };

  const classesChamp =
    'w-full rounded-md border border-black/15 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#B01E23] bg-white';

  return (
    <div className="space-y-8">
      {/* Entête */}
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
          </span>
          Boutique — produits, commandes et livraison
        </h1>
        <p className="mt-2 text-sm text-[#1A1A1A]/70">
          Gérez le catalogue en vente et en location journalière, les commandes des visiteurs et les zones de livraison.
        </p>
        {notice && (
          <p className="mt-3 rounded-md bg-green-50 border border-green-200 text-green-700 text-sm font-semibold px-3.5 py-2.5">
            {notice}
          </p>
        )}
        {erreur && (
          <p className="mt-3 rounded-md bg-[#B01E23]/5 border border-[#B01E23]/25 text-[#B01E23] text-sm font-semibold px-3.5 py-2.5" role="alert">
            {erreur}
          </p>
        )}
      </div>

      {/* FORMULAIRE PRODUIT */}
      {formulaireOuvert && (
        <form onSubmit={enregistrerProduit} className="rounded-xl border border-black/10 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
              {editionId ? 'Modifier le produit' : 'Nouveau produit'}
            </h2>
            <button
              type="button"
              onClick={() => setFormulaireOuvert(false)}
              aria-label="Fermer le formulaire"
              className="w-9 h-9 rounded-md hover:bg-[#F4F3F3] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Nom du produit *</span>
              <input
                type="text"
                value={form.nom}
                onChange={(e) => {
                  const nom = e.target.value;
                  setForm((f) => ({ ...f, nom, slug: editionId ? f.slug : slugify(nom) }));
                }}
                required
                className={`mt-1 ${classesChamp}`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Slug (URL)</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className={`mt-1 ${classesChamp} font-mono-tabular`}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={2}
                className={`mt-1 ${classesChamp}`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Famille</span>
              <select
                value={form.famille_slug}
                onChange={(e) => setForm((f) => ({ ...f, famille_slug: e.target.value }))}
                className={`mt-1 ${classesChamp}`}
              >
                {FAMILIES_BOUTIQUE.map((slug) => (
                  <option key={slug} value={slug}>
                    {slug}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Image (médiathèque)</span>
              <select
                value={form.media_id ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, media_id: e.target.value || null }))}
                className={`mt-1 ${classesChamp}`}
              >
                <option value="">— Aucune image —</option>
                {medias.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nom_fichier}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Prix d’achat (GNF)</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.prix_achat_gnf}
                onChange={(e) => setForm((f) => ({ ...f, prix_achat_gnf: e.target.value }))}
                placeholder="ex. 1850000 (vide = non vendu)"
                className={`mt-1 ${classesChamp} tabular-nums`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Location / jour (GNF)</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.prix_location_jour_gnf}
                onChange={(e) => setForm((f) => ({ ...f, prix_location_jour_gnf: e.target.value }))}
                placeholder="ex. 150000 (vide = non loué)"
                className={`mt-1 ${classesChamp} tabular-nums`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">Position d’affichage</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.position}
                onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                className={`mt-1 ${classesChamp} tabular-nums`}
              />
            </label>
            <div className="flex flex-wrap items-end gap-4">
              {[
                { id: 'vente_active' as const, label: 'En vente' },
                { id: 'location_active' as const, label: 'En location' },
                { id: 'vierge' as const, label: 'Vierge (sans marquage)' },
                { id: 'disponible' as const, label: 'Disponible (sinon rupture)' },
                { id: 'publie' as const, label: 'Publié' },
              ].map((t) => (
                <label key={t.id} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1A1A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form[t.id]}
                    onChange={(e) => setForm((f) => ({ ...f, [t.id]: e.target.checked }))}
                    className="w-4 h-4 accent-[#B01E23]"
                  />
                  {t.label}
                </label>
              ))}
            </div>
          </div>

          {form.vente_active && (
            <div className="rounded-lg border border-black/10 bg-[#F4F3F3]/60 p-4">
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/70">
                    Grille dégressive (façon Alibaba) — facultative
                  </p>
                  <p className="text-[11px] text-[#1A1A1A]/60 mt-0.5">
                    Ex. : 1 → 25 000 · 50 → 22 500 · 100 → 20 000 GNF. Champ « max » vide = illimité.
                    Laisser la grille vide pour appliquer un prix unique.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, paliers: [...f.paliers, { min: '', max: '', prix: '' }] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-[#B01E23] rounded-md cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Palier
                </button>
              </div>
              {form.paliers.length > 0 && (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/55">
                    <span className="col-span-3">Quantité min.</span>
                    <span className="col-span-3">Quantité max (vide = ∞)</span>
                    <span className="col-span-4">Prix unitaire GNF</span>
                    <span className="col-span-2" />
                  </div>
                  {form.paliers.map((palier, idx) => (
                    <div key={`palier-${idx}`} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={palier.min}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            paliers: f.paliers.map((p2, i2) => (i2 === idx ? { ...p2, min: e.target.value } : p2)),
                          }))
                        }
                        aria-label={`Quantité minimum du palier ${idx + 1}`}
                        className="col-span-3 rounded-md border border-black/15 px-2.5 py-2 text-sm tabular-nums bg-white"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={palier.max}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            paliers: f.paliers.map((p2, i2) => (i2 === idx ? { ...p2, max: e.target.value } : p2)),
                          }))
                        }
                        aria-label={`Quantité maximum du palier ${idx + 1} (vide pour illimité)`}
                        placeholder="∞"
                        className="col-span-3 rounded-md border border-black/15 px-2.5 py-2 text-sm tabular-nums bg-white"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={palier.prix}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            paliers: f.paliers.map((p2, i2) => (i2 === idx ? { ...p2, prix: e.target.value } : p2)),
                          }))
                        }
                        aria-label={`Prix unitaire du palier ${idx + 1}`}
                        className="col-span-4 rounded-md border border-black/15 px-2.5 py-2 text-sm tabular-nums bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, paliers: f.paliers.filter((_, i2) => i2 !== idx) }))}
                        aria-label={`Retirer le palier ${idx + 1}`}
                        className="col-span-2 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer justify-self-end"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-black/8">
            <button
              type="button"
              onClick={() => setFormulaireOuvert(false)}
              className="px-4 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={enCours}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              {enCours ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      )}

      {/* LISTE PRODUITS */}
      <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-black/8 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
              <Package className="w-4.5 h-4.5" strokeWidth={1.5} />
            </span>
            Produits ({produits.length})
          </h2>
          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            Nouveau produit
          </button>
        </div>

        {chargement ? (
          <div className="p-8 text-center text-sm text-[#1A1A1A]/60">Chargement…</div>
        ) : produits.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#1A1A1A]/60">Aucun produit — créez le premier.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/55 border-b border-black/8 bg-[#F4F3F3]/60">
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Prix achat</th>
                  <th className="px-4 py-3">Location / jour</th>
                  <th className="px-4 py-3">Modes</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {produits.map((produit) => (
                  <tr key={produit.id} className="border-b border-black/6 hover:bg-[#F4F3F3]/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-md overflow-hidden bg-[#F4F3F3] shrink-0 border border-black/8">
                          <ResilientImage src={produit.media?.url} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1A1A1A] truncate max-w-[240px]">{produit.nom}</p>
                          <p className="text-[11px] text-[#1A1A1A]/55 font-mono-tabular truncate max-w-[240px]">
                            {produit.slug} · pos. {produit.position}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatGnf(produit.prix_achat_gnf)}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {produit.prix_location_jour_gnf === null ? '—' : `${formatGnf(produit.prix_location_jour_gnf)}/j`}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {produit.vente_active && (
                          <span className="rounded bg-[#B01E23]/10 text-[#B01E23] px-2 py-0.5 text-[10px] font-bold">Vente</span>
                        )}
                        {produit.location_active && (
                          <span className="rounded bg-[#1878C0]/10 text-[#1878C0] px-2 py-0.5 text-[10px] font-bold">Location</span>
                        )}
                        {!(produit.publie ?? true) && (
                          <span className="rounded bg-black/10 text-[#1A1A1A]/60 px-2 py-0.5 text-[10px] font-bold">Brouillon</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(produit)}
                          className="px-3 py-1.5 text-xs font-bold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md cursor-pointer"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => supprimerProduit(produit)}
                          aria-label={`Supprimer ${produit.nom}`}
                          className="w-8 h-8 rounded-md inline-flex items-center justify-center text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* COMMANDES */}
      <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-black/8">
          <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
              <ShoppingBag className="w-4.5 h-4.5" strokeWidth={1.5} />
            </span>
            Commandes ({commandes.length})
          </h2>
        </div>
        {commandes.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#1A1A1A]/60">Aucune commande reçue pour le moment.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/55 border-b border-black/8 bg-[#F4F3F3]/60">
                  <th className="px-4 py-3">Réf. / Date</th>
                  <th className="px-4 py-3">Produit</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Livraison</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {commandes.map((commande) => (
                  <tr key={commande.id} className="border-b border-black/6 hover:bg-[#F4F3F3]/40 align-top">
                    <td className="px-4 py-3">
                      <p className="font-mono-tabular font-bold text-[#1A1A1A]">{commande.reference}</p>
                      <p className="text-[11px] text-[#1A1A1A]/55">{new Date(commande.created_at).toLocaleString('fr-FR')}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1A1A1A] max-w-[200px] truncate">{commande.produit_nom}</p>
                      <p className="text-[11px] text-[#1A1A1A]/55 tabular-nums">
                        {commande.type === 'achat' ? `Achat × ${commande.quantite}` : `Location ${commande.jours} j`}
                      </p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-bold text-[#B01E23]">{formatGnf(commande.sous_total_gnf + commande.frais_livraison_gnf)}</p>
                      <p className="text-[11px] text-[#1A1A1A]/55">
                        dont livraison {formatGnf(commande.frais_livraison_gnf)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1A1A1A]">
                        {commande.nom_client}
                        {commande.organisation ? ` — ${commande.organisation}` : ''}
                      </p>
                      <p className="text-[11px] text-[#1A1A1A]/55 tabular-nums">{commande.telephone} · {commande.courriel}</p>
                      {commande.note && <p className="text-[11px] text-[#1A1A1A]/60 mt-1 max-w-[220px]">« {commande.note} »</p>}
                    </td>
                    <td className="px-4 py-3 max-w-[200px]">
                      <p className="text-[#1A1A1A]/85">{commande.zone_livraison}</p>
                      <p className="text-[11px] text-[#1A1A1A]/55">{commande.adresse_livraison}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={commande.statut}
                        onChange={(e) => changerStatut(commande, e.target.value as CommandeStatut)}
                        aria-label={`Statut de la commande ${commande.reference}`}
                        className={`rounded-md border border-black/15 px-2 py-1.5 text-xs font-bold cursor-pointer ${STATUTS.find((s2) => s2.id === commande.statut)?.classe ?? ''}`}
                      >
                        {STATUTS.map((s2) => (
                          <option key={s2.id} value={s2.id}>
                            {s2.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* GRILLES TARIFAIRES — IMPORT CSV */}
      <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-black/8">
          <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
              <FileUp className="w-4.5 h-4.5" strokeWidth={1.5} />
            </span>
            Grilles tarifaires — import CSV
          </h2>
        </div>
        <div className="p-5 space-y-3">
          <p className="text-sm text-[#1A1A1A]/75 leading-relaxed">
            Renseignez toutes vos grilles dégressives dans un fichier CSV puis importez-le : les
            tarifs s’appliquent immédiatement sur le site. Colonnes attendues (séparateur{' '}
            <code className="font-mono-tabular bg-[#F4F3F3] px-1 rounded">;</code>) :{' '}
            <code className="font-mono-tabular text-xs bg-[#F4F3F3] px-1 rounded">
              slug;quantite_min;quantite_max;prix_achat_gnf;prix_location_jour_gnf
            </code>{' '}
            — une ligne par palier, « quantite_max » vide pour illimité, colonne location facultative.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exporterModeleCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md cursor-pointer"
            >
              <FileDown className="w-4 h-4" strokeWidth={1.5} />
              Exporter le modèle CSV
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer">
              <FileUp className="w-4 h-4" strokeWidth={1.5} />
              {importEnCours ? 'Import…' : 'Importer un CSV'}
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const fichier = e.target.files?.[0] ?? null;
                  e.target.value = '';
                  importerCsv(fichier);
                }}
              />
            </label>
          </div>
          {resultatImport && (
            <div className="rounded-md border border-black/10 bg-[#F4F3F3]/70 p-3.5 text-sm space-y-1.5">
              <p className="font-semibold text-[#1A1A1A]">
                {resultatImport.lignes_lues} ligne(s) lue(s) · {resultatImport.produits_mis_a_jour.length} produit(s)
                mis à jour
              </p>
              {resultatImport.produits_mis_a_jour.length > 0 && (
                <p className="text-xs text-[#1A1A1A]/70">
                  {resultatImport.produits_mis_a_jour.map((pj) => `${pj.slug} (${pj.paliers} paliers)`).join(' · ')}
                </p>
              )}
              {resultatImport.erreurs.length > 0 && (
                <ul className="text-xs text-[#B01E23] list-disc pl-4">
                  {resultatImport.erreurs.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* LIVRAISON */}
      <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-black/8">
          <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
              <Truck className="w-4.5 h-4.5" strokeWidth={1.5} />
            </span>
            Zones de livraison
          </h2>
        </div>
        {config && (
          <div className="p-5 space-y-3">
            {config.zones_livraison.map((zone, idx) => (
              <div key={`${zone.nom}-${idx}`} className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={zone.nom}
                  onChange={(e) => majZone(idx, 'nom', e.target.value)}
                  aria-label={`Nom de la zone ${idx + 1}`}
                  className={`${classesChamp} flex-1 min-w-[200px]`}
                />
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={zone.tarif_gnf}
                    onChange={(e) => majZone(idx, 'tarif_gnf', e.target.value)}
                    aria-label={`Tarif de la zone ${idx + 1} en francs guinéens`}
                    className={`${classesChamp} tabular-nums w-40 pr-12`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#1A1A1A]/50">GNF</span>
                </div>
                <button
                  type="button"
                  onClick={() => retirerZone(idx)}
                  disabled={config.zones_livraison.length <= 1}
                  aria-label={`Retirer la zone ${zone.nom}`}
                  className="w-9 h-9 rounded-md inline-flex items-center justify-center text-[#B01E23] hover:bg-[#B01E23]/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-black/8">
              <button
                type="button"
                onClick={ajouterZone}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                Ajouter une zone
              </button>
              <button
                type="button"
                onClick={enregistrerLivraison}
                disabled={enCours}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" strokeWidth={1.5} />
                {enCours ? 'Enregistrement…' : 'Enregistrer les zones'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
