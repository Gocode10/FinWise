import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const badgeColors = {
  Gold: "bg-yellow-400 text-yellow-900",
  Silver: "bg-gray-300 text-gray-800",
  Bronze: "bg-amber-700 text-amber-100"
};

export default function HabitTracker() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [freq, setFreq] = useState("daily");
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    fetchHabits();
    fetchSuggestions();
  }, []);

  async function fetchHabits() {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/habit`, { headers: authHeader });
      setHabits(res.data);
    } catch (e) {
      setError("Failed to load habits");
    }
    setLoading(false);
  }

  async function fetchSuggestions() {
    try {
      const res = await axios.get(`${API_BASE}/api/habit/suggestions`, { headers: authHeader });
      setSuggestions(res.data);
    } catch (e) {
      setSuggestions([]);
    }
  }

  async function addHabit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Habit name is required");
      return;
    }
    try {
      await axios.post(
        `${API_BASE}/api/habit`,
        { name, description: desc, frequency: freq },
        { headers: authHeader }
      );
      setName("");
      setDesc("");
      setFreq("daily");
      fetchHabits();
    } catch (e) {
      setError("Failed to add habit");
    }
  }

  async function addSuggestedHabit(suggestion) {
    setError("");
    try {
      await axios.post(
        `${API_BASE}/api/habit`,
        {
          name: suggestion.name,
          description: suggestion.description,
          frequency: suggestion.frequency
        },
        { headers: authHeader }
      );
      fetchHabits();
    } catch (e) {
      setError("Failed to add suggested habit");
    }
  }

  async function completeHabit(id) {
    setError("");
    try {
      await axios.post(`${API_BASE}/api/habit/${id}/complete`, {}, { headers: authHeader });
      fetchHabits();
    } catch (e) {
      setError("Failed to mark habit complete");
    }
  }

  async function deleteHabit(id) {
    setError("");
    try {
      await axios.delete(`${API_BASE}/api/habit/${id}`, { headers: authHeader });
      fetchHabits();
    } catch (e) {
      setError("Failed to delete habit");
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <h2 className="text-3xl font-bold mb-8 text-emerald-400 flex items-center gap-2">
        <span className="inline-block bg-emerald-500/20 rounded-full p-2">
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24"><path stroke="#10b981" strokeWidth="2" d="M12 3v18m9-9H3"/></svg>
        </span>
        Financial Habit Builder
      </h2>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Left: Form and Suggestions */}
        <div className="flex-1 min-w-0">
          <form onSubmit={addHabit} className="mb-10 space-y-4 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 rounded-2xl p-8 border border-neutral-800 shadow-xl">
            <div className="flex gap-4 items-end">
              <div className="flex-1 relative">
                <label className="block mb-1 text-zinc-400">Habit Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-zinc-100 border border-neutral-700 focus:outline-none"
                  required
                  autoComplete="off"
                />
              </div>
             
              <div className="w-56">
                <label className="block mb-1 text-zinc-400">Suggestions</label>
                <select
                  className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-zinc-100 border border-neutral-700 focus:outline-none"
                  onChange={e => {
                    const idx = e.target.value;
                    if (idx !== "") {
                      const s = suggestions[idx];
                      setName(s.name);
                      setDesc(s.description);
                      setFreq(s.frequency);
                    }
                  }}
                  defaultValue=""
                >
                  <option value="">Select a suggestion...</option>
                  {suggestions.map((s, i) => (
                    <option key={i} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block mb-1 text-zinc-400">Description</label>
              <input
                type="text"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-zinc-100 border border-neutral-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block mb-1 text-zinc-400">Frequency</label>
              <select
                value={freq}
                onChange={e => setFreq(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 text-zinc-100 border border-neutral-700 focus:outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold shadow hover:scale-[1.03] transition-transform"
            >
              Add Habit
            </button>
            {error && <div className="mt-2 text-red-400">{error}</div>}
          </form>
          {/* Habit Suggestions */}
          {suggestions.length > 0 && (
            <div className="mb-10 bg-neutral-900 rounded-2xl p-6 border border-neutral-800 shadow-xl">
              <h3 className="text-lg font-semibold text-emerald-400 mb-4">Suggested Habits</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {suggestions.map((s, i) => (
                  <div key={i} className="flex flex-col justify-between bg-neutral-800 rounded-xl p-4 shadow border border-neutral-700">
                    <div>
                      <div className="font-medium text-zinc-100 text-lg mb-1">{s.name}</div>
                      <div className="text-xs text-zinc-400 mb-2">{s.description}</div>
                      <div className="text-xs text-emerald-400">{s.frequency}</div>
                    </div>
                    <button
                      onClick={() => addSuggestedHabit(s)}
                      className="mt-3 px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {/* Right: Habits List */}
        <div className="w-full md:w-[420px] xl:w-[500px] flex-shrink-0">
          <h3 className="text-xl font-bold text-emerald-400 mb-4 flex items-center gap-2">
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path stroke="#10b981" strokeWidth="2" d="M12 3v18m9-9H3"/></svg>
            Your Habits & Achievements
          </h3>
          <div className="flex flex-col gap-6">
            {loading ? (
              <div className="h-24 bg-white/10 rounded animate-pulse" />
            ) : habits.length === 0 ? (
              <div className="text-zinc-400">No habits yet. Add one above!</div>
            ) : (
              habits.map(habit => (
                <div key={habit._id} className="bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 rounded-2xl p-6 border border-neutral-800 shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="text-xl font-semibold text-zinc-100 mb-1 flex items-center gap-2">
                      {habit.name}
                      {habit.badge && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${badgeColors[habit.badge]}`}>{habit.badge} Badge</span>
                      )}
                    </div>
                    <div className="text-xs text-zinc-400 mb-2">{habit.description}</div>
                    <div className="flex gap-2 items-center mb-2">
                      <span className="text-xs text-zinc-400">{habit.frequency}</span>
                      <span className="text-xs text-emerald-400">Streak: {habit.streak}</span>
                      <span className="text-xs text-amber-400">Longest: {habit.longestStreak}</span>
                    </div>
                    {/* Achievements Section */}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {habit.streak >= 7 && (
                        <span className="bg-emerald-600/80 text-white px-2 py-1 rounded text-xs font-bold shadow">7-Day Streak!</span>
                      )}
                      {habit.streak >= 30 && (
                        <span className="bg-amber-500/80 text-white px-2 py-1 rounded text-xs font-bold shadow">30-Day Streak!</span>
                      )}
                      {habit.longestStreak >= 100 && (
                        <span className="bg-indigo-500/80 text-white px-2 py-1 rounded text-xs font-bold shadow">100-Day Achievement!</span>
                      )}
                      {habit.badge && (
                        <span className={`px-2 py-1 rounded text-xs font-bold ${badgeColors[habit.badge]}`}>{habit.badge} Badge</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => completeHabit(habit._id)}
                      className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold"
                    >
                      Mark Complete
                    </button>
                    <button
                      onClick={() => deleteHabit(habit._id)}
                      className="px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
