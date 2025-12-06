import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function formatINR(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "₹0";
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

const categories = [
  "House",
  "Car",
  "Education",
  "Retirement",
  "Wedding",
  "Vacation",
  "Emergency Fund",
  "Other",
];

const priorities = ["Low", "Medium", "High"];

export default function Goals() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [savingId, setSavingId] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: "",
      category: "",
      targetAmount: "",
      currentAmount: "",
      targetDate: "",
      priority: "Medium",
    },
  });

  async function fetchAll() {
    setLoading(true);
    setErr("");
    try {
      const [listRes, sumRes] = await Promise.all([
        axios.get(`${API_BASE}/api/goal`, { headers: authHeader }),
        axios.get(`${API_BASE}/api/goal/summary`, { headers: authHeader }),
      ]);
      setGoals(Array.isArray(listRes.data) ? listRes.data : []);
      setSummary(sumRes.data || null);
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to load goals");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const onCreate = async (values) => {
    setErr("");
    try {
      const payload = {
        name: values.name,
        category: values.category,
        targetAmount: Number(values.targetAmount),
        currentAmount: Number(values.currentAmount || 0),
        targetDate: values.targetDate,
        priority: values.priority,
      };
      await axios.post(`${API_BASE}/api/goal/create`, payload, { headers: authHeader });
      reset();
      await fetchAll();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to create goal");
    }
  };

  const onQuickUpdate = async (goalId, patch) => {
    try {
      setSavingId(goalId);
      await axios.put(`${API_BASE}/api/goal/${goalId}`, patch, { headers: authHeader });
      await fetchAll();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to update goal");
    } finally {
      setSavingId(null);
    }
  };

  const onDelete = async (goalId) => {
    try {
      setSavingId(goalId);
      await axios.delete(`${API_BASE}/api/goal/${goalId}`, { headers: authHeader });
      await fetchAll();
    } catch (e) {
      setErr(e?.response?.data?.msg || "Failed to delete goal");
    } finally {
      setSavingId(null);
    }
  };

  const avgProgress = useMemo(() => {
    if (!goals.length) return 0;
    return Math.round(goals.reduce((s, g) => s + (Number(g.progress) || 0), 0) / goals.length);
  }, [goals]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Goals</h1>
          <p className="text-sm text-zinc-400">Create and track your financial goals with monthly plans.</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-zinc-400">Total Goals</div>
          <div className="mt-2 text-2xl font-semibold text-white">{summary?.totalGoals ?? goals.length}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-zinc-400">Monthly Investment</div>
          <div className="mt-2 text-2xl font-semibold text-white">
            {formatINR(summary?.totalMonthlyInvestment ?? goals.reduce((s, g) => s + (g.monthlyInvestment || 0), 0))}
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="text-xs text-zinc-400">Average Progress</div>
          <div className="mt-2 text-2xl font-semibold text-white">{Math.round(summary?.averageProgress ?? avgProgress)}%</div>
        </div>
      </div>

      {/* Create Form */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h2 className="mb-4 text-sm font-medium text-zinc-200">Create Goal</h2>
        {err && (
          <div className="mb-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">{err}</div>
        )}
        <form onSubmit={handleSubmit(onCreate)} className="grid grid-cols-1 gap-4 md:grid-cols-6">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-zinc-400">Name</label>
            <input
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("name", { required: true, minLength: 2 })}
              placeholder="e.g., Buy a car"
            />
            {errors.name && <p className="mt-1 text-[11px] text-red-400">Enter a valid name</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Category</label>
            <select
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("category", { required: true })}
            >
              <option value="">Select</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.category && <p className="mt-1 text-[11px] text-red-400">Select a category</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Target Amount (₹)</label>
            <input
              type="number"
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("targetAmount", { required: true, min: 1 })}
              placeholder="1000000"
            />
            {errors.targetAmount && <p className="mt-1 text-[11px] text-red-400">Enter target amount</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Current Amount (₹)</label>
            <input
              type="number"
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("currentAmount", { min: 0 })}
              placeholder="0"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Target Date</label>
            <input
              type="date"
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("targetDate", { required: true })}
            />
            {errors.targetDate && <p className="mt-1 text-[11px] text-red-400">Select a date</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Priority</label>
            <select
              className="w-full rounded-md border border-white/10 bg-neutral-900 px-3 py-2 text-sm text-white outline-none"
              {...register("priority", { required: true })}
            >
              {priorities.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="md:col-span-6">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-500/90 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Create Goal
            </button>
          </div>
        </form>
      </div>

      {/* Goals List */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-200">Your Goals</h2>
        </div>

        {loading ? (
          <div className="grid place-items-center h-40 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">Loading…</div>
        ) : goals.length === 0 ? (
          <div className="grid place-items-center h-40 rounded-lg border border-dashed border-white/10 text-zinc-500 text-sm">No goals yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {goals.map((g) => {
              const allocObj = g?.monthlyAllocation || {};
              const allocations = Object.entries(allocObj).filter(([_, v]) => Number(v) > 0);

              return (
                <div key={g._id} className="rounded-lg border border-white/10 bg-neutral-900/60 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-white">{g.name}</div>
                      <div className="text-[11px] text-zinc-400">
                        {g.category} • Priority {g.priority} • {new Date(g.targetDate).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={() => onDelete(g._id)}
                      disabled={savingId === g._id}
                      className="text-xs text-red-300 hover:text-red-200"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">Target</div>
                      <div className="font-semibold text-white">{formatINR(g.targetAmount)}</div>
                    </div>
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">Current</div>
                      <div className="font-semibold text-white">{formatINR(g.currentAmount)}</div>
                    </div>
                    <div className="rounded bg-white/5 p-2">
                      <div className="text-zinc-400">Monthly Plan</div>
                      <div className="font-semibold text-emerald-400">{formatINR(g.monthlyInvestment || 0)}</div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <div className="text-zinc-400">Progress</div>
                      <div className="text-zinc-300">{Math.round(g.progress || 0)}%</div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded bg-white/10">
                      <div
                        className="h-2 rounded bg-emerald-500/80"
                        style={{ width: `${Math.min(100, Math.max(0, g.progress || 0))}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-zinc-400">Update Current Amount</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={g._editValue ?? g.currentAmount}
                          onChange={(e) => {
                            const newGoals = goals.map(goal =>
                              goal._id === g._id ? { ...goal, _editValue: e.target.value } : goal
                            );
                            setGoals(newGoals);
                          }}
                          className="w-full rounded-md border border-white/10 bg-neutral-900 px-2 py-1 text-xs text-white outline-none"
                        />
                        <button
                          onClick={() => {
                            const v = Number(g._editValue ?? g.currentAmount);
                            onQuickUpdate(g._id, { currentAmount: v });
                            // clear edit value after save
                            setGoals(goals.map(goal =>
                              goal._id === g._id ? { ...goal, _editValue: undefined } : goal
                            ));
                          }}
                          disabled={savingId === g._id}
                          className="rounded-md bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/20"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                    
                  </div>

                  {/* AI Allocation */}
                  {allocations.length > 0 ? (
                    <div className="mt-3 rounded border border-white/10 p-2">
                      <div className="mb-1 text-[11px] text-zinc-400">AI Monthly Allocation</div>
                      <div className="grid grid-cols-2 gap-2">
                        {allocations.map(([fund, amt]) => (
                          <div key={fund} className="rounded bg-white/5 p-2 text-xs">
                            <div className="text-zinc-400">{fund}</div>
                            <div className="font-semibold text-emerald-400">{formatINR(Number(amt))}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 rounded border border-dashed border-white/10 p-2 text-[11px] text-zinc-500">
                      Allocation will appear after plan is computed.
                    </div>
                  )}

                  {g.aiExplanation && (
                    <div className="mt-2 text-[11px] text-zinc-400">{g.aiExplanation}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
