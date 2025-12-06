import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {Chart as ChartJS,CategoryScale,LinearScale,BarElement,Tooltip,Legend} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function formatINR(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "₹0";
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

function sumObjectValues(obj) {
  if (!obj) return 0;
  if (typeof obj === "number") return obj;
  if (typeof obj === "object") {
    return Object.values(obj).reduce((acc, v) => acc + (typeof v === "number" ? v : 0), 0);
  }
  return 0;
}

export default function OpportunityOptimizer() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      idleAmount: "",
      startDate: "",
      endDate: "",
    },
  });

  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  async function fetchHistory() {
    try {
      const res = await axios.get(`${API_BASE}/api/opportunity`, { headers: authHeader });
      setHistory(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      // If unauthenticated or empty, ignore softly
      setHistory([]);
    }
  }

  useEffect(() => { fetchHistory(); }, []);

  const onSubmit = async (values) => {
    setError("");
    setSaving(true);
    try {
      const payload = {
        idleAmount: Number(values.idleAmount),
        startDate: values.startDate,
        endDate: values.endDate,
      };
      const res = await axios.post(`${API_BASE}/api/opportunity/calculate`, payload, { headers: authHeader });
      setResult(res.data);
      reset({ ...values }); // keep the inputs
      await fetchHistory();
    } catch (e) {
      setError(e?.response?.data?.msg || "Failed to calculate opportunity returns");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/opportunity/${id}`, { headers: authHeader });
      if (result?._id === id) setResult(null);
      await fetchHistory();
    } catch {
      // ignore
    }
  };

  const computedTotals = useMemo(() => {
    const m = result?.missedReturns || {};
    // Get FD values as array
    const fdValues = Object.entries(m.fd || m.bankFD || m.fixedDeposits || {}).map(([bank, value]) => ({ bank, value: Number(value) }));
    const mfValues = Object.entries(m.mf || m.mutualFunds || m.funds || {}).map(([fund, value]) => ({ fund, value: Number(value) }));
    const nifty = Number(m.nifty) || 0;

    // Sort and get top 2 for FD and MF
    const sortedFD = [...fdValues].sort((a, b) => b.value - a.value);
    const sortedMF = [...mfValues].sort((a, b) => b.value - a.value);
    const fdMax = sortedFD[0]?.value || 0;
    const fdTop2 = sortedFD.slice(0,2);
    const mfMax = sortedMF[0]?.value || 0;
    const mfTop2 = sortedMF.slice(0,2);

    // Best overall
    const best = Math.max(fdMax, mfMax, nifty);
    let bestLabel = "FD";
    if (best === mfMax) bestLabel = "Mutual Funds";
    if (best === nifty) bestLabel = "Nifty";
    return { fdMax, fdTop2, mfMax, mfTop2, nifty, best, bestLabel };
  }, [result]);

  const chartData = useMemo(() => {
    return {
      labels: ["FD", "Mutual Funds", "Nifty"],
      datasets: [
        {
          label: "Missed Returns (₹)",
          data: [computedTotals.fdMax, computedTotals.mfMax, computedTotals.nifty],
          backgroundColor: ["#22c55e", "#06b6d4", "#f59e0b"],
          borderRadius: 6,
        },
      ],
    };
  }, [computedTotals]);

  const chartOptions = {
    plugins: {
      legend: { labels: { color: "#e5e7eb" } },
      tooltip: { callbacks: {
        label: (ctx) => ` ${formatINR(ctx.parsed.y)}`
      }}
    },
    scales: {
      x: { ticks: { color: "#a1a1aa" }, grid: { color: "rgba(255,255,255,0.06)" } },
      y: { ticks: { color: "#a1a1aa", callback: (v) => `₹${v/1000}k` }, grid: { color: "rgba(255,255,255,0.06)" } },
    },
  };

  return (
    <div className="relative">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white">Opportunity Optimizer</h1>
        <p className="text-sm text-zinc-400">
          Estimate regret from idle money and see what you could've earned in FD, MFs, or Nifty.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
  {/* Form */}
  <div className="lg:col-span-1 rounded-xl border border-white/10 bg-white/5 p-5 self-start">
          <h2 className="mb-4 text-sm font-medium text-zinc-200">Calculate Missed Returns</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Idle Amount (₹)</label>
              <input
                type="number"
                step="1"
                className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                {...register("idleAmount", { required: true, min: 1 })}
                placeholder="e.g., 200000"
              />
              {errors.idleAmount && (
                <p className="mt-1 text-xs text-red-400">Please enter a positive amount</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-zinc-400">Start Date</label>
                <input
                  type="date"
                  className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  {...register("startDate", { required: true })}
                />
                {errors.startDate && (
                  <p className="mt-1 text-xs text-red-400">Start date required</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-400">End Date</label>
                <input
                  type="date"
                  className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  {...register("endDate", { required: true })}
                />
                {errors.endDate && (
                  <p className="mt-1 text-xs text-red-400">End date required</p>
                )}
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-500/90 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 focus:outline-none disabled:opacity-60"
            >
              {saving ? "Calculating…" : "Calculate"}
            </button>
          </form>

          

          {/* AI Suggestions Section below form */}
          {result && (() => {
            let tips = [];
            if (Array.isArray(result?.aiSuggestions)) {
              tips = result.aiSuggestions.filter(Boolean);
            } else if (typeof result?.aiSuggestions === 'string') {
              tips = result.aiSuggestions.split('\n').filter(Boolean);
            }
            if (tips.length > 0) {
              return (
                <div className="mt-6 rounded-lg border border-blue-500/30 bg-gradient-to-br from-blue-900/40 to-blue-800/60 p-5 shadow-lg">
                  <div className="mb-2 text-xs text-blue-300 font-bold uppercase tracking-widest">AI Tips</div>
                  <ul className="list-disc pl-5 text-base text-blue-100 font-medium space-y-2">
                    {tips.map((tip, idx) => (
                      <li key={idx} className="mb-1 leading-relaxed text-blue-200 transition-colors duration-150 hover:text-blue-400">
                        <span className="font-semibold italic">{tip.replace(/^\d+\.?\s*/, "")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            return null;
          })()}
        </div>

        {/* Results */}
        <div className="lg:col-span-2 rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-sm font-medium text-zinc-200">Results</h2>

          {!result ? (
            <div className="grid place-items-center h-56 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">
              Calculate to see results here.
            </div>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                  <p className="text-xs text-zinc-400">FD Missed (Max)</p>
                  <p className="mt-1 text-lg font-semibold text-emerald-400">
                    {formatINR(computedTotals.fdMax)}
                  </p>
                  <div className="mt-2 text-xs text-zinc-400">Top 2 FDs:</div>
                  <ul className="text-xs text-zinc-200">
                    {computedTotals.fdTop2.map(fd => (
                      <li key={fd.bank}>{fd.bank}: {formatINR(fd.value)}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                  <p className="text-xs text-zinc-400">Mutual Funds Missed (Max)</p>
                  <p className="mt-1 text-lg font-semibold text-cyan-400">
                    {formatINR(computedTotals.mfMax)}
                  </p>
                  <div className="mt-2 text-xs text-zinc-400">Top 2 MFs:</div>
                  <ul className="text-xs text-zinc-200">
                    {computedTotals.mfTop2.map(mf => (
                      <li key={mf.fund}>{mf.fund}: {formatINR(mf.value)}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                  <p className="text-xs text-zinc-400">Nifty Missed</p>
                  <p className="mt-1 text-lg font-semibold text-amber-400">
                    {formatINR(computedTotals.nifty)}
                  </p>
                </div>
              </div>



              <div className="mb-4 rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                <div className="mb-3 text-xs text-zinc-400">
                  Best missed return source
                </div>
                <div className="text-sm">
                  <span className="text-zinc-300">Top:</span>{" "}
                  <span className="font-medium text-white">{computedTotals.bestLabel}</span>{" "}
                  <span className="text-zinc-400">•</span>{" "}
                  <span className="text-emerald-400">{formatINR(computedTotals.best)}</span>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                <Bar data={chartData} options={chartOptions} height={120} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* History */}
      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-200">History</h2>
        </div>

        {history.length === 0 ? (
          <div className="grid place-items-center h-40 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">
            No records yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {history.map((h) => {
              const m = h?.missedReturns || {};
              const fd = sumObjectValues(m.fd || m.bankFD || m.fixedDeposits);
              const mf = sumObjectValues(m.mf || m.mutualFunds || m.funds);
              const nifty = sumObjectValues(m.nifty);
              return (
                <div
                  key={h._id}
                  className="rounded-lg border border-white/10 bg-neutral-900/60 p-4 cursor-pointer hover:border-emerald-400"
                  onClick={() => setResult(h)}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-white">
                      {formatINR(h.idleAmount)} idle
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(h._id); }}
                      className="text-xs text-red-300 hover:text-red-200"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    {new Date(h.startDate).toLocaleDateString()} → {new Date(h.endDate).toLocaleDateString()}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">FD</div>
                      <div className="font-semibold text-emerald-400">{formatINR(fd)}</div>
                    </div>
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">MF</div>
                      <div className="font-semibold text-cyan-400">{formatINR(mf)}</div>
                    </div>
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">Nifty</div>
                      <div className="font-semibold text-amber-400">{formatINR(nifty || 0)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}