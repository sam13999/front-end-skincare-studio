import { useEffect, useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import { fetchVisits, type VisitTotals, type VisitsSummary } from "@/lib/adminApi";
import { isInternalDevice, setInternalDevice } from "@/lib/visits";

function Totals({ label, totals }: { label: string; totals: VisitTotals }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-950">{totals.visitors}</p>
      <p className="text-xs text-slate-500">visiteurs · {totals.views} pages vues</p>
    </div>
  );
}

function TopList({ title, rows }: { title: string; rows: Array<{ name: string; views: number }> }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-500">{title}</p>
      {rows.length === 0 ? <p className="mt-1 text-sm text-slate-400">Aucune donnée.</p> : (
        <ul className="mt-1 grid gap-1 text-sm">
          {rows.slice(0, 6).map((row) => (
            <li key={row.name} className="flex justify-between gap-3">
              <span className="truncate text-slate-700">{row.name}</span>
              <span className="font-semibold text-slate-900">{row.views}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function VisitsPanel({ token }: { token: string }) {
  const [data, setData] = useState<VisitsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [internal, setInternal] = useState(isInternalDevice());

  async function load() {
    setLoading(true);
    setError("");
    try {
      const summary = await fetchVisits(token, 30);
      if (!summary?.today || !summary.last_7_days || !summary.last_30_days) throw new Error("Réponse inattendue du compteur.");
      setData(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const recent = (Array.isArray(data?.series) ? data.series : []).slice(-14);
  const peak = Math.max(1, ...recent.map((row) => row.views));

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="visits-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-slate-400" />
          <h2 id="visits-title" className="font-semibold text-slate-950">Visites du site</h2>
        </div>
        <button type="button" className="action-button" onClick={() => load()}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Actualiser les visites
        </button>
      </div>

      {error && <div role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      {data && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Totals label="Aujourd’hui" totals={data.today} />
            <Totals label="7 derniers jours" totals={data.last_7_days} />
            <Totals label="30 derniers jours" totals={data.last_30_days} />
          </div>
          <div className="mt-4" aria-label="Pages vues par jour, 14 derniers jours">
            <div className="flex h-16 items-end gap-1">
              {recent.map((row) => (
                <div key={row.day} title={`${row.day} : ${row.views} pages vues`}
                  className="flex-1 rounded-t bg-slate-900/80" style={{ height: `${Math.max(4, (row.views / peak) * 100)}%` }} />
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Pages vues par jour, 14 derniers jours</p>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TopList title="Pages les plus vues (30 jours)" rows={data.top_pages || []} />
            <TopList title="Origine des visites (30 jours)" rows={data.top_sources || []} />
          </div>
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          {internal ? "Cet appareil est exclu du compteur." : "Cet appareil est compté dans les visites."}
        </p>
        <button type="button" className="action-button" onClick={() => { setInternalDevice(!internal); setInternal(!internal); }}>
          {internal ? "Recompter cet appareil" : "Exclure cet appareil"}
        </button>
      </div>
    </section>
  );
}
