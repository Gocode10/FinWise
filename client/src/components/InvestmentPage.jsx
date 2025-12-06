import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const categories = [
  "Equity",
  "Debt",
  "Hybrid",
  "Gold",
  "Real Estate",
  "Other"
];
const riskLevels = ["Low", "Medium", "High"];

export default function InvestmentPage() {
  // State for selected watchlist fund
  const [selectedFund, setSelectedFund] = useState(null);
  async function addToWatchlist(rec) {
    setErr("");
    try {
      const payload = {
        name: rec.name,
        category: rec.category,
        expectedReturn: rec.expectedReturn,
        riskLevel: rec.riskLevel,
        explanation: rec.explanation,
        isInWatchlist: true,
        goal: recommendForm.goal,
        amount: recommendForm.amount,
        timeline: recommendForm.timeline
      };
      await axios.post(`${API_BASE}/api/investment/watchlist`, payload, { headers: authHeader });
      await fetchInvestments();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to add to watchlist");
    }
  }
  const [recommendForm, setRecommendForm] = useState({
    goal: "",
    amount: "",
    riskLevel: "Medium",
    timeline: ""
  });
  const [recommendations, setRecommendations] = useState([]);

  async function handleDelete(id) {
    setErr("");
    try {
      await axios.delete(`${API_BASE}/api/investment/watchlist/${id}`, { headers: authHeader });
      await fetchInvestments();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to delete investment");
    }
  }

  async function handleRecommend(e) {
    e.preventDefault();
    setErr("");
    setRecommendations([]);
    try {
      const payload = { ...recommendForm, amount: Number(recommendForm.amount), timeline: Number(recommendForm.timeline) };
      const res = await axios.post(`${API_BASE}/api/investment/recommend`, payload, { headers: authHeader });
      setRecommendations(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to get recommendations");
    }
  }
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({
    name: "",
    category: "",
    expectedReturn: "",
    riskLevel: "Medium",
    explanation: "",
    isInWatchlist: false,
    goal: "",
    amount: "",
    timeline: ""
  });

  async function fetchInvestments() {
    setLoading(true);
    setErr("");
    try {
      const res = await axios.get(`${API_BASE}/api/investment/investments`, { headers: authHeader });
      setInvestments(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to load investments");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvestments();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setErr("");
    try {
      const payload = { ...form, expectedReturn: Number(form.expectedReturn), amount: Number(form.amount), timeline: Number(form.timeline), isInWatchlist: form.isInWatchlist };
      if (form.isInWatchlist) {
        await axios.post(`${API_BASE}/api/investment/watchlist`, payload, { headers: authHeader });
      } else {
        await axios.post(`${API_BASE}/api/investment/investments`, payload, { headers: authHeader });
      }
      setForm({
        name: "",
        category: "",
        expectedReturn: "",
        riskLevel: "Medium",
        explanation: "",
        isInWatchlist: false,
        goal: "",
        amount: "",
        timeline: ""
      });
      await fetchInvestments();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to create investment");
    }
  }

  return (
    <div className="flex flex-row max-w-7xl mx-auto py-8 gap-8">
      {/* Watchlist Sidebar */}
      <div className="w-80 shrink-0">
        <div className="rounded-xl border border-emerald-400/30 bg-neutral-900/40 p-5 h-full">
          <h3 className="text-lg font-bold text-emerald-400 mb-2">Watchlist</h3>
          <div className="space-y-3">
            {loading ? (
              <div className="rounded border border-dashed border-emerald-400/30 p-3 text-xs text-zinc-400">Loading…</div>
            ) : investments.filter(inv => inv.isInWatchlist).length === 0 ? (
              <div className="rounded border border-dashed border-emerald-400/30 p-3 text-xs text-zinc-400">No funds in watchlist.</div>
            ) : (
              investments.filter(inv => inv.isInWatchlist).map(inv => (
                <button
                  key={inv._id}
                  className={`w-full text-left rounded-lg border border-emerald-400/30 bg-neutral-900/60 p-3 mb-1 hover:bg-emerald-900/20 ${selectedFund && selectedFund._id === inv._id ? 'ring-2 ring-emerald-400' : ''}`}
                  onClick={() => setSelectedFund(inv)}
                >
                  <div className="font-semibold text-emerald-300 text-base">{inv.name}</div>
                  <div className="text-xs text-emerald-200">{inv.category} • Risk: {inv.riskLevel} • {inv.timeline ? `${inv.timeline} yrs` : ""}</div>
                  <div className="text-xs text-zinc-400">{inv.goal ? `Goal: ${inv.goal}` : ""}</div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="flex-1 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Investments</h1>
        <p className="text-sm text-zinc-400">Track and manage your investments, returns, and risk levels.</p>
      </div>

      {/* Create Investment Form */}
      {/* Recommendation Form */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-900/10 p-5 mb-6">
        <h2 className="mb-4 text-sm font-medium text-blue-300">Get Fund Recommendations</h2>
        <form onSubmit={handleRecommend} className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={recommendForm.goal} onChange={e => setRecommendForm(f => ({...f, goal: e.target.value}))} placeholder="Goal" required />
          <input type="number" className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={recommendForm.amount} onChange={e => setRecommendForm(f => ({...f, amount: e.target.value}))} placeholder="Amount" required />
          <select className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={recommendForm.riskLevel} onChange={e => setRecommendForm(f => ({...f, riskLevel: e.target.value}))} required>
            {riskLevels.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <input type="number" className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={recommendForm.timeline} onChange={e => setRecommendForm(f => ({...f, timeline: e.target.value}))} placeholder="Timeline (years)" required />
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-blue-500/90 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 md:col-span-4">Get Recommendations</button>
        </form>

        {recommendations.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-bold text-blue-300 mb-2">Recommended Funds:</h3>
            <div className="space-y-3">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="rounded-lg border border-blue-500/20 bg-blue-900/20 p-3">
                  <div className="font-semibold text-blue-200 text-base">{rec.name}</div>
                  <div className="text-xs text-blue-300">
                    Category: {rec.category} • Risk: {rec.riskLevel} • Expected Return: {rec.expectedReturn}%
                  </div>
                  <div className="mt-2 text-sm text-blue-100">{rec.explanation}</div>
                  <div className="mt-1 text-sm text-blue-100">
                    Goal: {recommendForm.goal} • Amount: {recommendForm.amount} • Timeline: {recommendForm.timeline} yrs
                  </div>
                  <button onClick={() => addToWatchlist(rec)} className="mt-2 rounded bg-emerald-500/80 px-3 py-1 text-xs text-white font-semibold hover:bg-emerald-600">Add to Watchlist</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Selected Watchlist Fund Details */}
      {selectedFund && (
        <div className="rounded-xl border border-emerald-400/30 bg-neutral-900/40 p-5">
          <h3 className="text-lg font-bold text-emerald-400 mb-2">Fund Details</h3>
          <div className="rounded-lg border border-blue-500/20 bg-blue-900/20 p-3">
            <div className="font-semibold text-blue-200 text-base">{selectedFund.name}</div>
            <div className="text-xs text-blue-300">
              Category: {selectedFund.category} • Risk: {selectedFund.riskLevel} • Expected Return: {selectedFund.expectedReturn}%
            </div>
            <div className="mt-2 text-sm text-blue-100">{selectedFund.explanation}</div>
            <div className="mt-1 text-sm text-blue-100">
              Goal: {selectedFund.goal} • Amount: {selectedFund.amount} • Timeline: {selectedFund.timeline} yrs
            </div>
            <button onClick={() => handleDelete(selectedFund._id)} className="mt-2 rounded bg-red-500/80 px-3 py-1 text-xs text-white font-semibold hover:bg-red-600">Remove from Watchlist</button>
          </div>
        </div>
      )}
  <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-4 text-sm font-medium text-zinc-200">Add Investment</h2>
        {err && <div className="mb-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">{err}</div>}
        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Investment Name" required />
          <select className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} required>
            <option value="">Category</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="number" className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={form.expectedReturn} onChange={e => setForm(f => ({...f, expectedReturn: e.target.value}))} placeholder="Expected Return (%)" required />
          <select className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={form.riskLevel} onChange={e => setForm(f => ({...f, riskLevel: e.target.value}))} required>
            {riskLevels.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none md:col-span-2" value={form.explanation} onChange={e => setForm(f => ({...f, explanation: e.target.value}))} placeholder="Explanation" required />
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" type="number" value={form.amount} onChange={e => setForm(f => ({...f, amount: e.target.value}))} placeholder="Amount" />
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" type="number" value={form.timeline} onChange={e => setForm(f => ({...f, timeline: e.target.value}))} placeholder="Timeline (years)" />
          <label className="flex items-center gap-2 text-xs text-zinc-400">
            <input type="checkbox" checked={form.isInWatchlist} onChange={e => setForm(f => ({...f, isInWatchlist: e.target.checked}))} />
            Add to Watchlist
          </label>
          <input className="rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none" value={form.goal} onChange={e => setForm(f => ({...f, goal: e.target.value}))} placeholder="Linked Goal (optional)" />
          <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-500/90 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 md:col-span-4">Add Investment</button>
        </form>
      </div>

      <div className="rounded-xl border border-white/10 bg-gradient-to-br from-blue-900/10 to-emerald-900/10 p-5">
        <h2 className="mb-4 text-lg font-bold text-white">Your Investments</h2>
        {loading ? (
          <div className="grid place-items-center h-40 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">Loading…</div>
        ) : investments.filter(inv => !inv.isInWatchlist).length === 0 ? (
          <div className="grid place-items-center h-40 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">No investments yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {investments.filter(inv => !inv.isInWatchlist).map(inv => (
              <div key={inv._id} className="group rounded-2xl border border-white/10 bg-neutral-900/70 shadow-lg hover:shadow-emerald-900/30 transition-shadow p-6 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl font-bold text-blue-300 group-hover:text-emerald-400 transition-colors">{inv.name}</span>
                    {inv.goal && <span className="ml-2 px-2 py-0.5 rounded bg-blue-500/20 text-xs text-blue-200">Goal: {inv.goal}</span>}
                  </div>
                  <div className="text-xs text-zinc-400 mb-2">{inv.category} • Risk: {inv.riskLevel} • {inv.timeline ? `${inv.timeline} yrs` : ""}</div>
                  <div className="mt-2 text-sm text-zinc-200">{inv.explanation}</div>
                </div>
                <div className="mt-4 flex gap-4">
                  <div className="flex-1 rounded-lg bg-white/5 p-3 text-center">
                    <div className="text-xs text-zinc-400">Amount</div>
                    <div className="font-semibold text-white text-lg">{inv.amount ? inv.amount.toLocaleString() : "-"}</div>
                  </div>
                  <div className="flex-1 rounded-lg bg-white/5 p-3 text-center">
                    <div className="text-xs text-zinc-400">Expected Return</div>
                    <div className="font-semibold text-emerald-400 text-lg">{inv.expectedReturn}%</div>
                  </div>
                </div>
                <button onClick={() => handleDelete(inv._id)} className="mt-6 w-full rounded bg-red-500/80 px-4 py-2 text-xs text-white font-semibold hover:bg-red-600 transition-colors">Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
  );
}
