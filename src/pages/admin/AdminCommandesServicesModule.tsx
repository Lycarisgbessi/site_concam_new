import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { CommandeService } from '../../types';

const STATUTS: Array<{ id: CommandeService['statut']; label: string; classe: string }> = [
  { id: 'nouvelle', label: 'Nouvelle', classe: 'bg-[#1878C0]/10 text-[#1878C0]' },
  { id: 'confirmee', label: 'Confirmée', classe: 'bg-[#F07800]/15 text-[#8A4A00]' },
  { id: 'en_cours', label: 'En cours', classe: 'bg-purple-100 text-purple-700' },
  { id: 'livree', label: 'Livrée', classe: 'bg-green-100 text-green-700' },
  { id: 'annulee', label: 'Annulée', classe: 'bg-black/10 text-[#1A1A1A]/70' },
];

export function AdminCommandesServicesModule() {
  const [commandes, setCommandes] = useState<CommandeService[]>([]);
  const [chargement, setChargement] = useState(true);
  const [notice, setNotice] = useState('');
  const [erreur, setErreur] = useState('');
  const [ouvertes, setOuvertes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    apiFetch<{ commandes: CommandeService[] }>('/api/admin/commandes-services')
      .then((res) => setCommandes(res.commandes ?? []))
      .catch((err) => setErreur(err instanceof Error ? err.message : 'Chargement impossible.'))
      .finally(() => setChargement(false));
  }, []);

  const changerStatut = async (commande: CommandeService, statut: CommandeService['statut']) => {
    try {
      await apiFetch(`/api/admin/commandes-services/${commande.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ statut }),
      });
      setCommandes((prev) => prev.map((c) => (c.id === commande.id ? { ...c, statut } : c)));
      setNotice(`Commande ${commande.reference} → ${statut}.`);
      window.setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Mise à jour impossible.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
            <ClipboardList className="w-5 h-5" strokeWidth={1.5} />
          </span>
          Commandes de services
        </h1>
        <p className="mt-2 text-sm text-[#1A1A1A]/70">
          Les demandes précises transmises par les visiteurs : service choisi, options, besoin,
          délai et coordonnées. Suivez chaque commande avec son statut.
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

      <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
        {chargement ? (
          <div className="p-10 text-center text-sm text-[#1A1A1A]/60">Chargement…</div>
        ) : commandes.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#1A1A1A]/60">
            Aucune commande de service reçue pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-black/6">
            {commandes.map((commande) => (
              <article key={commande.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono-tabular font-bold text-[#1A1A1A] text-sm">
                      {commande.reference}
                      <span className="ml-2 text-[11px] font-semibold text-[#1A1A1A]/55">
                        {new Date(commande.created_at).toLocaleString('fr-FR')}
                      </span>
                    </p>
                    <p className="mt-1 font-display text-base font-bold text-[#1A1A1A]">
                      {commande.service_nom}
                    </p>
                    <p className="text-[11px] text-[#1A1A1A]/55">
                      Famille : {commande.famille_nom}
                      {commande.quantite ? ` · quantité ${commande.quantite}` : ''}
                    </p>
                  </div>
                  <select
                    value={commande.statut}
                    onChange={(e) =>
                      changerStatut(commande, e.target.value as CommandeService['statut'])
                    }
                    aria-label={`Statut de la commande ${commande.reference}`}
                    className={`rounded-md border border-black/15 px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                      STATUTS.find((s) => s.id === commande.statut)?.classe ?? ''
                    }`}
                  >
                    {STATUTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                {commande.details && (
                  <p className="mt-3 text-sm text-[#1A1A1A]/80 leading-relaxed bg-[#F4F3F3] rounded-md p-3">
                    {commande.details}
                  </p>
                )}

                {(commande.options ?? []).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {commande.options.map((opt, i) => (
                      <span
                        key={i}
                        className="rounded bg-white border border-black/10 px-2 py-0.5 text-[10px] font-semibold text-[#1A1A1A]/75"
                      >
                        {opt.label} : {opt.valeur}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1A1A1A]/70">
                  <span>
                    <strong className="font-semibold text-[#1A1A1A]">{commande.nom_client}</strong>
                    {commande.organisation ? ` — ${commande.organisation}` : ''} ·{' '}
                    <span className="tabular-nums">{commande.telephone}</span> · {commande.courriel}
                  </span>
                  <span className="flex items-center gap-2">
                    {commande.delai_souhaite && (
                      <span className="rounded bg-white border border-black/10 px-2 py-0.5">
                        Délai : {commande.delai_souhaite}
                      </span>
                    )}
                    {commande.budget_indicatif && (
                      <span className="rounded bg-white border border-black/10 px-2 py-0.5">
                        Budget : {commande.budget_indicatif}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setOuvertes((prev) => ({ ...prev, [commande.id]: !prev[commande.id] }))
                      }
                      className="text-[#B01E23] font-bold hover:underline cursor-pointer"
                    >
                      {ouvertes[commande.id] ? 'Masquer' : 'Détails complets'}
                    </button>
                  </span>
                </div>
                {ouvertes[commande.id] && (
                  <div className="mt-2 rounded-md border border-black/10 bg-[#F4F3F3]/70 p-3 text-xs text-[#1A1A1A]/75 space-y-1">
                    <p>
                      <strong>Service :</strong> {commande.famille_nom} › {commande.service_nom}
                    </p>
                    <p>
                      <strong>Client :</strong> {commande.nom_client} — {commande.telephone} —{' '}
                      {commande.courriel}
                      {commande.organisation ? ` — ${commande.organisation}` : ''}
                    </p>
                    <p className="font-mono-tabular break-all">
                      <strong>Identifiant interne :</strong> {commande.id}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
