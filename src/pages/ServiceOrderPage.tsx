import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Info,
  Layers,
  Mail,
  Phone,
  Store,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { commandeServiceSchema } from '../shared/schemas';
import { RevealOnScroll } from '../components/MotionPrimitives';
import type { FamilleService, SousServiceItem } from '../types';

/** Accès rapides : services les plus demandés (famille, sous-service). */
const ACCES_RAPIDES: Array<{ label: string; famille: string; service: string }> = [
  { label: 'Parution dans le magazine Réussite', famille: 'presse-et-medias', service: 'magazine-reussite-insertions-et-publireportages' },
  { label: 'Rédaction d’articles et communiqués', famille: 'presse-et-medias', service: 'relations-presse-et-couverture-mediatique' },
  { label: 'Capsule vidéo institutionnelle', famille: 'creation-contenu-audiovisuel', service: 'capsules-video-institutionnelles' },
  { label: 'Site web sur mesure', famille: 'services-digitaux', service: 'sites-web-sur-mesure-full-stack' },
  { label: 'Enseignes lumineuses LED', famille: 'signaletique-entreprise', service: 'enseignes-lumineuses-led' },
  { label: 'Habillage de véhicule', famille: 'decoration-numerique', service: 'total-covering-et-marquage-vehicules' },
];

const DELAIS = ['Dans la semaine', 'Dans le mois', 'Dans les 3 mois', 'Flexible'];

export function ServiceOrderPage() {
  const [searchParams] = useSearchParams();
  const [families, setFamilies] = useState<FamilleService[]>([]);
  const [loading, setLoading] = useState(true);

  const [familleSlug, setFamilleSlug] = useState('');
  const [serviceSlug, setServiceSlug] = useState('');
  const [optionChoisies, setOptionChoisies] = useState<Record<string, string>>({});
  const [quantite, setQuantite] = useState('');
  const [details, setDetails] = useState('');
  const [delai, setDelai] = useState('');
  const [budget, setBudget] = useState('');
  const [nomClient, setNomClient] = useState('');
  const [telephone, setTelephone] = useState('');
  const [courriel, setCourriel] = useState('');
  const [organisation, setOrganisation] = useState('');

  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [reference, setReference] = useState('');

  useEffect(() => {
    document.title = 'Commander un service — Agence CONCAM | Conakry';
    apiFetch<{ families: FamilleService[] }>('/api/services')
      .then((res) => setFamilies(res.families ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Préremplissage depuis les fiches services (?famille=&service=)
  useEffect(() => {
    if (families.length === 0) return;
    const f = searchParams.get('famille');
    const s = searchParams.get('service');
    if (f && families.some((fam) => fam.slug === f)) {
      setFamilleSlug(f);
      if (s) setServiceSlug(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [families]);

  const familleSelectionnee = families.find((f) => f.slug === familleSlug) ?? null;
  const sousServices = useMemo(
    () => familleSelectionnee?.sous_services ?? [],
    [familleSelectionnee],
  );
  const serviceSelectionne: SousServiceItem | null = useMemo(
    () => sousServices.find((s) => s.slug === serviceSlug) ?? null,
    [sousServices, serviceSlug],
  );

  const choisirAccesRapide = (acces: { label: string; famille: string; service: string }) => {
    setFamilleSlug(acces.famille);
    setServiceSlug(acces.service);
    setOptionChoisies({});
    window.scrollTo({ top: 240, behavior: 'smooth' });
  };

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    if (!familleSlug || !serviceSlug) {
      setErreur('Veuillez choisir le service souhaité.');
      return;
    }
    setErreur('');
    const options = serviceSelectionne
      ? (serviceSelectionne.options ?? [])
          .filter((opt) => (optionChoisies[opt.label] ?? '').trim() !== '')
          .map((opt) => ({ label: opt.label, valeur: optionChoisies[opt.label] }))
      : [];
    const charge = {
      familleSlug,
      serviceSlug,
      ...(quantite.trim() !== '' ? { quantite: Number(quantite.replace(/\s/g, '')) } : {}),
      ...(options.length > 0 ? { options } : {}),
      details,
      delaiSouhaite: delai,
      budgetIndicatif: budget,
      nomClient,
      telephone,
      courriel,
      organisation,
    };
    const parsed = commandeServiceSchema.safeParse(charge);
    if (!parsed.success) {
      setErreur(parsed.error.issues[0]?.message ?? 'Formulaire invalide.');
      return;
    }
    setEnCours(true);
    try {
      const res = await apiFetch<{ success: boolean; reference: string; message: string }>(
        '/api/commandes-services',
        { method: 'POST', body: JSON.stringify(parsed.data) },
      );
      setReference(res.reference);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'La commande n’a pas pu être transmise.');
    } finally {
      setEnCours(false);
    }
  };

  const classesChamp =
    'w-full rounded-md border border-black/15 px-3 py-2.5 text-sm bg-white focus-visible:outline-2 focus-visible:outline-[#B01E23]';

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#1A1A1A] text-white overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-sm bg-white text-[#B01E23] text-xs font-bold uppercase tracking-wider mb-4">
            <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.5} />
            Commande de service
          </span>
          <h1
            className="font-display font-extrabold text-white tracking-tight"
            style={{ fontSize: 'clamp(1.9rem, 3.6vw, 3rem)' }}
          >
            Commander un service précis
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-3xl leading-relaxed">
            Rédaction d’articles, parution dans le magazine Réussite, publicité web ou
            bannière, capsule vidéo, enseignes, impression… Choisissez le service exact
            parmi nos 10 familles et transmettez votre commande : elle arrive
            directement chez nos conseillers avec sa référence de suivi.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F3F3] py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {reference ? (
            /* ---------- CONFIRMATION ---------- */
            <div className="rounded-2xl bg-white border border-black/10 p-8 sm:p-12 text-center anim-fade-up">
              <div className="w-14 h-14 rounded-full bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center mb-4">
                <CheckCircle2 className="w-7 h-7" strokeWidth={1.5} />
              </div>
              <p className="font-display text-xl font-bold text-[#1A1A1A]">
                Votre commande de service est enregistrée !
              </p>
              <p className="mt-2 text-sm text-[#1A1A1A]/75 max-w-md mx-auto">
                Référence <strong className="font-mono-tabular">{reference}</strong> — nos
                conseillers vous contactent sous 24 heures ouvrées pour cadrer votre besoin
                et valider les conditions.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReference('');
                    setDetails('');
                    setQuantite('');
                    setOptionChoisies({});
                    setDelai('');
                    setBudget('');
                  }}
                  className="px-6 py-3 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md cursor-pointer"
                >
                  Commander un autre service
                </button>
                <Link
                  to="/boutique"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#1A1A1A] bg-[#F4F3F3] hover:bg-black/10 rounded-md"
                >
                  <Store className="w-4 h-4" strokeWidth={1.5} />
                  Voir aussi notre boutique
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Accès rapides */}
              <RevealOnScroll className="mb-8">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60 mb-3 flex items-center gap-2">
                  <Info className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Services les plus demandés — accès en un clic
                </p>
                <div className="flex flex-wrap gap-2">
                  {ACCES_RAPIDES.map((acces) => {
                    const actif = familleSlug === acces.famille && serviceSlug === acces.service;
                    return (
                      <button
                        key={acces.service}
                        type="button"
                        onClick={() => choisirAccesRapide(acces)}
                        className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                          actif
                            ? 'bg-[#B01E23] text-white border-[#B01E23]'
                            : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
                        }`}
                      >
                        {acces.label}
                      </button>
                    );
                  })}
                </div>
              </RevealOnScroll>

              {loading ? (
                <div className="rounded-2xl bg-white border border-black/10 p-10 text-center text-sm text-[#1A1A1A]/60">
                  Chargement du catalogue…
                </div>
              ) : (
                <form onSubmit={soumettre} className="space-y-6">
                  {/* 01 · Votre service */}
                  <div className="rounded-2xl bg-white border border-black/10 p-6 sm:p-8">
                    <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5 mb-5">
                      <span className="w-8 h-8 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center font-mono-tabular text-xs font-bold">
                        01
                      </span>
                      <Layers className="w-4.5 h-4.5 text-[#B01E23]" strokeWidth={1.5} />
                      Votre service
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Famille de services *
                        </span>
                        <select
                          value={familleSlug}
                          onChange={(e) => {
                            setFamilleSlug(e.target.value);
                            setServiceSlug('');
                            setOptionChoisies({});
                          }}
                          required
                          className={`mt-1 ${classesChamp}`}
                        >
                          <option value="">Choisir une famille…</option>
                          {families.map((fam) => (
                            <option key={fam.slug} value={fam.slug}>
                              {fam.nom}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Service précis *
                        </span>
                        <select
                          value={serviceSlug}
                          onChange={(e) => {
                            setServiceSlug(e.target.value);
                            setOptionChoisies({});
                          }}
                          required
                          disabled={!familleSlug}
                          className={`mt-1 ${classesChamp} disabled:opacity-50`}
                        >
                          <option value="">
                            {familleSlug ? 'Choisir le service…' : 'Choisissez d’abord une famille'}
                          </option>
                          {sousServices.map((s) => (
                            <option key={s.slug} value={s.slug}>
                              {s.nom}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {serviceSelectionne && (
                      <div className="mt-4 rounded-xl bg-[#F4F3F3] border border-black/8 p-4">
                        <p className="text-sm text-[#1A1A1A]/80 leading-relaxed">
                          {serviceSelectionne.description}
                        </p>
                        {serviceSelectionne.usages.length > 0 && (
                          <p className="mt-2 text-xs text-[#1A1A1A]/60">
                            Usages : {serviceSelectionne.usages.join(' · ')}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Options propres au service choisi */}
                    {serviceSelectionne && (serviceSelectionne.options ?? []).length > 0 && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {(serviceSelectionne.options ?? []).map((opt) => (
                          <label key={opt.label} className="block">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                              {opt.label}
                            </span>
                            <select
                              value={optionChoisies[opt.label] ?? ''}
                              onChange={(e) =>
                                setOptionChoisies((prev) => ({ ...prev, [opt.label]: e.target.value }))
                              }
                              className={`mt-1 ${classesChamp}`}
                            >
                              <option value="">Sans préférence</option>
                              {opt.valeurs.map((v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    )}

                    <label className="block mt-4 max-w-[220px]">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                        Quantité (facultatif)
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={quantite}
                        onChange={(e) => setQuantite(e.target.value)}
                        placeholder="ex. 5"
                        className={`mt-1 ${classesChamp} tabular-nums`}
                      />
                    </label>
                  </div>

                  {/* 02 · Votre besoin */}
                  <div className="rounded-2xl bg-white border border-black/10 p-6 sm:p-8">
                    <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5 mb-5">
                      <span className="w-8 h-8 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center font-mono-tabular text-xs font-bold">
                        02
                      </span>
                      Votre besoin
                    </h2>
                    <div className="space-y-4">
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Détails du besoin *
                        </span>
                        <textarea
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          required
                          rows={4}
                          placeholder="Décrivez précisément votre besoin : objectifs, contenu, quantités, supports concernés…"
                          className={`mt-1 ${classesChamp}`}
                        />
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                            Délai souhaité
                          </span>
                          <select
                            value={delai}
                            onChange={(e) => setDelai(e.target.value)}
                            className={`mt-1 ${classesChamp}`}
                          >
                            <option value="">Sans contrainte particulière</option>
                            {DELAIS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                            Budget indicatif (facultatif)
                          </span>
                          <input
                            type="text"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            placeholder="ex. 500 000 – 1 000 000 GNF"
                            className={`mt-1 ${classesChamp} tabular-nums`}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* 03 · Vos coordonnées */}
                  <div className="rounded-2xl bg-white border border-black/10 p-6 sm:p-8">
                    <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5 mb-5">
                      <span className="w-8 h-8 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center font-mono-tabular text-xs font-bold">
                        03
                      </span>
                      Vos coordonnées
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Nom complet *
                        </span>
                        <input
                          type="text"
                          value={nomClient}
                          onChange={(e) => setNomClient(e.target.value)}
                          required
                          className={`mt-1 ${classesChamp}`}
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Téléphone *
                        </span>
                        <input
                          type="tel"
                          value={telephone}
                          onChange={(e) => setTelephone(e.target.value)}
                          required
                          className={`mt-1 ${classesChamp} tabular-nums`}
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Courriel *
                        </span>
                        <input
                          type="email"
                          value={courriel}
                          onChange={(e) => setCourriel(e.target.value)}
                          required
                          className={`mt-1 ${classesChamp}`}
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/60">
                          Organisation (facultatif)
                        </span>
                        <input
                          type="text"
                          value={organisation}
                          onChange={(e) => setOrganisation(e.target.value)}
                          className={`mt-1 ${classesChamp}`}
                        />
                      </label>
                    </div>

                    {erreur && (
                      <p className="mt-4 text-xs font-semibold text-[#B01E23]" role="alert">
                        {erreur}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={enCours}
                      className="mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold text-white bg-[#B01E23] hover:bg-[#7A1A1E] rounded-md transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {enCours ? 'Transmission…' : 'Transmettre ma commande de service'}
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <p className="mt-3 text-[11px] text-[#1A1A1A]/55 leading-relaxed">
                      Votre commande reçoit une référence de suivi et arrive directement chez
                      nos conseillers — ils vous contactent sous 24 heures ouvrées pour cadrer
                      le besoin, le devis et le calendrier.
                    </p>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </section>

      {/* Rappel boutique + contact direct */}
      <section className="bg-white py-14 border-t border-black/8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/boutique"
            className="group rounded-2xl border border-black/10 bg-[#F4F3F3] p-6 flex items-center gap-4 hover:border-[#B01E23]/40 transition-colors"
          >
            <span className="w-11 h-11 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <span className="flex-1">
              <span className="font-display text-base font-bold text-[#1A1A1A] block">
                Notre boutique
              </span>
              <span className="text-xs text-[#1A1A1A]/70 block mt-0.5">
                Produits à vendre et à louer — tarifs affichés, commande en ligne
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-[#B01E23] transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
          </Link>
          <div className="rounded-2xl border border-black/10 bg-[#F4F3F3] p-6 flex items-center gap-4">
            <span className="w-11 h-11 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <span className="text-sm text-[#1A1A1A]/80 leading-relaxed">
              Un doute sur le service adapté ? Appelez-nous au{' '}
              <a href="tel:+224622857035" className="font-bold text-[#B01E23] tabular-nums hover:underline">
                +224 622 85 70 35
              </a>{' '}
              ou écrivez à{' '}
              <a href="mailto:agenceconcam@gmail.com" className="font-semibold text-[#1A1A1A] hover:underline">
                agenceconcam@gmail.com
              </a>
              <Mail className="w-3.5 h-3.5 inline ml-1 text-[#1A1A1A]/50" strokeWidth={1.5} />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
