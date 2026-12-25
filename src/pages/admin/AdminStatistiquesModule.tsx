import { useEffect, useState } from 'react';
import { BarChart3, Eye, Monitor, Smartphone, Tablet } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface StatsReponse {
  periode_jours: number;
  kpis: {
    aujourdhui: number;
    hier: number;
    sept_jours: number;
    trente_jours: number;
    visiteurs_uniques_trente_jours: number;
  };
  par_chemin: Array<{ chemin: string; total: number }>;
  par_heure: Array<{ heure: number; total: number }>;
  par_jour: Array<{ jour: string; total: number }>;
  par_appareil: Array<{ appareil: string; total: number }>;
  recentes: Array<{
    chemin: string;
    referrer: string;
    session_id: string;
    appareil: string;
    created_at: string;
  }>;
}

const APPAREILS_ICONES: Record<string, typeof Monitor> = {
  mobile: Smartphone,
  tablette: Tablet,
  ordinateur: Monitor,
};

export function AdminStatistiquesModule() {
  const [stats, setStats] = useState<StatsReponse | null>(null);
  const [jours, setJours] = useState<7 | 30 | 90>(7);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  const charger = (periode: number) => {
    setChargement(true);
    setErreur('');
    apiFetch<StatsReponse>(`/api/admin/statistiques?jours=${periode}`)
      .then((res) => setStats(res))
      .catch((err) => setErreur(err instanceof Error ? err.message : 'Chargement impossible.'))
      .finally(() => setChargement(false));
  };

  useEffect(() => {
    charger(jours);
  }, [jours]);

  const maxChemin = Math.max(1, ...(stats?.par_chemin ?? []).map((c) => c.total));
  const maxHeure = Math.max(1, ...(stats?.par_heure ?? []).map((h) => h.total));
  const maxJour = Math.max(1, ...(stats?.par_jour ?? []).map((j) => j.total));
  const totalAppareils = (stats?.par_appareil ?? []).reduce((a, p) => a + p.total, 0);

  const libelleChemin = (chemin: string): string => {
    if (chemin === '/') return 'Accueil';
    return chemin;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#B01E23]/10 text-[#B01E23] inline-flex items-center justify-center">
            <BarChart3 className="w-5 h-5" strokeWidth={1.5} />
          </span>
          Statistiques de visite
        </h1>
        <p className="mt-2 text-sm text-[#1A1A1A]/70">
          Pages vues, visiteurs, heures de passage et traçabilité du comportement des visiteurs.
        </p>
        {erreur && (
          <p className="mt-3 rounded-md bg-[#B01E23]/5 border border-[#B01E23]/25 text-[#B01E23] text-sm font-semibold px-3.5 py-2.5" role="alert">
            {erreur}
          </p>
        )}
      </div>

      {/* Sélecteur de période */}
      <div className="flex items-center gap-2" role="group" aria-label="Période des statistiques">
        {([7, 30, 90] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setJours(p)}
            className={`px-4 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
              jours === p
                ? 'bg-[#B01E23] text-white border-[#B01E23]'
                : 'bg-white text-[#1A1A1A] border-black/10 hover:border-[#B01E23]'
            }`}
          >
            {p} derniers jours
          </button>
        ))}
      </div>

      {chargement ? (
        <div className="rounded-xl border border-black/10 bg-white p-10 text-center text-sm text-[#1A1A1A]/60">
          Chargement des statistiques…
        </div>
      ) : !stats ? (
        <div className="rounded-xl border border-black/10 bg-white p-10 text-center text-sm text-[#1A1A1A]/60">
          Aucune donnée disponible.
        </div>
      ) : (
        <>
          {/* KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: "Visites aujourd'hui", valeur: stats.kpis.aujourdhui },
              { label: 'Visites hier', valeur: stats.kpis.hier },
              { label: '7 derniers jours', valeur: stats.kpis.sept_jours },
              { label: '30 derniers jours', valeur: stats.kpis.trente_jours },
              { label: 'Visiteurs uniques (30 j)', valeur: stats.kpis.visiteurs_uniques_trente_jours },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-black/10 bg-white p-5">
                <p className="font-display text-3xl font-extrabold text-[#B01E23] tabular-nums">{kpi.valeur}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/55 leading-snug">
                  {kpi.label}
                </p>
              </div>
            ))}
          </div>

          {/* Pages les plus visitées */}
          <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-black/8">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                Pages les plus visitées ({stats.periode_jours} jours)
              </h2>
            </div>
            <div className="p-5 space-y-2.5">
              {stats.par_chemin.length === 0 && (
                <p className="text-sm text-[#1A1A1A]/60">Aucune visite enregistrée sur la période.</p>
              )}
              {stats.par_chemin.map((ligne) => (
                <div key={ligne.chemin} className="flex items-center gap-3">
                  <span className="w-48 sm:w-64 shrink-0 truncate text-sm font-semibold text-[#1A1A1A]" title={ligne.chemin}>
                    {libelleChemin(ligne.chemin)}
                  </span>
                  <div className="flex-1 h-5 rounded bg-[#F4F3F3] overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full rounded bg-[#B01E23]"
                      style={{ width: `${Math.round((ligne.total / maxChemin) * 100)}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-sm font-bold tabular-nums text-[#1A1A1A]">{ligne.total}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Heures de visite */}
            <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-black/8">
                <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                  Heures de visite ({stats.periode_jours} jours)
                </h2>
              </div>
              <div className="p-5">
                <div className="flex items-end gap-1 h-32" aria-hidden="true">
                  {stats.par_heure.map((h) => (
                    <div
                      key={h.heure}
                      title={`${h.heure} h : ${h.total} visite(s)`}
                      className="flex-1 bg-[#1878C0] rounded-t min-h-[2px]"
                      style={{ height: `${Math.max(2, Math.round((h.total / maxHeure) * 100))}%` }}
                    />
                  ))}
                </div>
                <div className="flex gap-1 mt-1.5 text-[9px] text-[#1A1A1A]/50 tabular-nums" aria-hidden="true">
                  {stats.par_heure.map((h) => (
                    <span key={`l-${h.heure}`} className="flex-1 text-center">
                      {h.heure % 3 === 0 ? h.heure : ''}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Appareils */}
            <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-black/8">
                <h2 className="font-display text-lg font-bold text-[#1A1A1A]">Appareils utilisés</h2>
              </div>
              <div className="p-5 space-y-3.5">
                {stats.par_appareil.length === 0 && (
                  <p className="text-sm text-[#1A1A1A]/60">Aucune donnée sur la période.</p>
                )}
                {stats.par_appareil.map((a) => {
                  const Icone = APPAREILS_ICONES[a.appareil] ?? Monitor;
                  const pourcent = totalAppareils > 0 ? Math.round((a.total / totalAppareils) * 100) : 0;
                  return (
                    <div key={a.appareil} className="flex items-center gap-3">
                      <Icone className="w-4 h-4 text-[#1A1A1A]/60 shrink-0" strokeWidth={1.5} />
                      <span className="w-24 text-sm font-semibold text-[#1A1A1A] capitalize">{a.appareil}</span>
                      <div className="flex-1 h-4 rounded bg-[#F4F3F3] overflow-hidden" aria-hidden="true">
                        <div className="h-full bg-[#1878C0]" style={{ width: `${pourcent}%` }} />
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[#1A1A1A] w-10 text-right">{pourcent}%</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Visites par jour */}
          <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-black/8">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
                Visites par jour ({stats.par_jour.length} jours avec activité)
              </h2>
            </div>
            <div className="p-5">
              <div className="flex items-end gap-1.5 h-28 flex-wrap" aria-hidden="true">
                {stats.par_jour.map((j) => (
                  <div
                    key={j.jour}
                    title={`${j.jour} : ${j.total} visite(s)`}
                    className="bg-[#B01E23] rounded-t min-w-[10px] min-h-[3px] flex-1"
                    style={{ height: `${Math.max(3, Math.round((j.total / maxJour) * 100))}%` }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10px] text-[#1A1A1A]/55 tabular-nums">
                {stats.par_jour.map((j) => (
                  <span key={`l-${j.jour}`}>
                    {j.jour.slice(5)} ({j.total})
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Traçabilité récente */}
          <section className="rounded-xl border border-black/10 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-black/8">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A] flex items-center gap-2.5">
                <Eye className="w-4.5 h-4.5 text-[#B01E23]" strokeWidth={1.5} />
                Dernières visites (traçabilité)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/55 border-b border-black/8 bg-[#F4F3F3]/60">
                    <th className="px-4 py-3">Heure</th>
                    <th className="px-4 py-3">Page</th>
                    <th className="px-4 py-3">Appareil</th>
                    <th className="px-4 py-3">Provenance</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentes.map((v, i) => (
                    <tr key={i} className="border-b border-black/6 hover:bg-[#F4F3F3]/40">
                      <td className="px-4 py-2.5 tabular-nums text-[#1A1A1A]/70 whitespace-nowrap">
                        {new Date(v.created_at).toLocaleString('fr-FR')}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-[#1A1A1A]">{libelleChemin(v.chemin)}</td>
                      <td className="px-4 py-2.5 text-[#1A1A1A]/75 capitalize">{v.appareil}</td>
                      <td className="px-4 py-2.5 text-[#1A1A1A]/60 max-w-[220px] truncate">{v.referrer || '—'}</td>
                    </tr>
                  ))}
                  {stats.recentes.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-sm text-[#1A1A1A]/60">
                        Aucune visite enregistrée pour le moment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
