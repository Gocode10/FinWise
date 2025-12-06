import React, { useEffect, useState, useRef } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
const ResponsiveGridLayout = WidthProvider(Responsive);
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function NewsSidebar({ news }) {
  const scrollRef = useRef(null);
  useEffect(() => {
    if (!scrollRef.current) return;
    let scrollAmount = 0;
    const interval = setInterval(() => {
      if (scrollRef.current) {
        scrollAmount += 1;
        scrollRef.current.scrollTop = scrollAmount;
        // Reset scroll if reached bottom
        if (scrollRef.current.scrollTop + scrollRef.current.clientHeight >= scrollRef.current.scrollHeight) {
          scrollAmount = 0;
        }
      }
    }, 50);
    return () => clearInterval(interval);
  }, [news]);
  return (
    <aside className="hidden lg:flex flex-col w-80 h-[600px] sticky top-8 bg-neutral-950/90 border-l border-emerald-400/10 shadow-lg rounded-xl p-4 overflow-y-auto" ref={scrollRef}>
  <h2 className="text-lg font-bold text-emerald-400 mb-3">Latest Financial News</h2>
      {news.length === 0 ? (
        <div className="text-zinc-400">No news available.</div>
      ) : (
  <ul className="space-y-4">
          {news.map((n, i) => (
            <li key={i}>
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-300 hover:text-emerald-400 font-semibold transition">
                {n.title}
              </a>
              <div className="text-xs text-zinc-400">{n.source.name}</div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function formatINR(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "₹0";
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

function HealthMeter({ score }) {
  // Simple radial meter
  const color = score >= 80 ? "emerald" : score >= 60 ? "amber" : "red";
  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={100} height={100} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="#181c1c" stroke="#333" strokeWidth="2" />
        <circle
          cx="50" cy="50" r="40"
          stroke={color === "emerald" ? "#10b981" : color === "amber" ? "#f59e42" : "#ef4444"}
          strokeWidth="8"
          fill="none"
          strokeDasharray={2 * Math.PI * 40}
          strokeDashoffset={2 * Math.PI * 40 * (1 - score / 100)}
          style={{ transition: "stroke-dashoffset 1s" }}
        />
        <text x="50" y="56" textAnchor="middle" fontSize="2em" fill="#fff">{score}</text>
      </svg>
      <div className={`mt-2 text-${color}-400 font-bold`}>Health: {score}/100</div>
    </div>
  );
}

function BadgeList({ badges }) {
  // badges* (represents habit names)
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {badges.length === 0 ? (
        <span className="text-xs text-zinc-500">No habits yet.</span>
      ) : (
        badges.map((habitName, i) => (
          <span key={i} className="px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 text-neutral-900 animate-bounce">
            {habitName}
          </span>
        ))
      )}
    </div>
  );
}

export default function DashboardFull() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState([]);

  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  const defaultLayouts = {
    lg: [
      { i: "health", x: 0, y: 0, w: 1, h: 2 },
      { i: "income", x: 1, y: 0, w: 1, h: 2 },
      { i: "investments", x: 2, y: 0, w: 1, h: 2 },
      { i: "opportunities", x: 0, y: 2, w: 1, h: 2 },
      { i: "goals", x: 1, y: 2, w: 1, h: 2 },
      { i: "habits", x: 2, y: 2, w: 1, h: 2 },
    ],
  };
  const [layouts, setLayouts] = useState(defaultLayouts);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  // Fetch news
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/news`, {headers: authHeader});
        console.log('NewsAPI headlines response:', res.data);
        if (res.data.articles && res.data.articles.length > 0) {  
          setNews(res.data.articles);
        } else {
          // Fallback to broader search
          const fallbackRes = await axios.get(`${API_BASE}/api/news/fallback`, {headers: authHeader});
          console.log('NewsAPI fallback response:', fallbackRes.data);
          setNews(fallbackRes.data.articles || []);
        }
      } catch (e) {
        console.log('NewsAPI error:', e);
        setNews([]);
      }
    })();
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/api/dashboard/full`, { headers: authHeader });
        if (alive) setData(res.data);
      } catch (e) {
        if (alive) setErr(e?.response?.data?.msg || "Failed to load dashboard");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (loading) {
    return <div className="h-40 flex items-center justify-center text-zinc-400">Loading dashboard…</div>;
  }
  if (err) {
    return <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{err}</div>;
  }
  if (!data) return null;

  return (
  <div className="max-w-7xl mx-auto py-4 px-2 flex flex-row gap-4">
      {/* Main dashboard */}
  <div className="flex-1 space-y-4">
        <h1 className="text-2xl font-bold text-white mb-2">Dashboard</h1>
        <div className="mb-4">
          <div className="rounded-xl border border-emerald-400/30 bg-neutral-900/60 p-4 flex flex-col items-center justify-center">
            <HealthMeter score={data.healthScore} />
            <div className="mt-4 text-sm text-zinc-300 max-w-xl text-center">
              <span className="font-bold text-emerald-400">Financial Health Meter</span> is a quick snapshot of your overall financial status.<br />
              <span className="font-bold">Score Calculation:</span> Based on your income, investments, active goals, habit badges, and missed opportunities.<br />
              <span className="font-bold">Colors:</span> <span className="text-emerald-400">Green</span> (excellent), <span className="text-amber-400">Amber</span> (average), <span className="text-red-400">Red</span> (needs improvement).<br />
              Track your score to see how your financial habits and decisions improve your overall health!
            </div>
          </div>
        </div>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          <div className="rounded-xl border border-emerald-400/20 bg-neutral-900/40 p-3 flex flex-col min-h-[220px]">
            <h2 className="text-lg font-semibold text-emerald-400 mb-2">Income</h2>
            <div className="text-sm text-zinc-300">Total: <span className="font-bold">{data.income.total}</span></div>
            <div className="text-sm text-zinc-300">Monthly: <span className="font-bold">{data.income.monthly}</span></div>
            <div className="text-xs text-zinc-400 mt-2">Sources: {data.income.sources.join(", ") || "-"}</div>
          </div>
          <div className="rounded-xl border border-blue-400/20 bg-neutral-900/40 p-3 flex flex-col min-h-[220px]">
            <h2 className="text-lg font-semibold text-blue-400 mb-2">Investments</h2>
            <div className="text-sm text-zinc-300">Total Invested: <span className="font-bold">{data.investments.total}</span></div>
            <div className="mt-2">
              <div className="text-xs text-zinc-400 mb-1">Watchlist:</div>
              {data.investments.watchlist.length === 0 ? (
                <div className="text-xs text-zinc-500">No funds in watchlist.</div>
              ) : (
                <ul className="space-y-1">
                  {data.investments.watchlist.map((w, i) => (
                    <li key={i} className="rounded bg-blue-900/20 px-2 py-1 text-xs text-blue-200">
                      {w.name} <span className="text-zinc-400">({w.category})</span> <span className="text-emerald-400">{w.amount}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-amber-400/20 bg-neutral-900/40 p-3 flex flex-col min-h-[220px]">
            <h2 className="text-lg font-semibold text-amber-400 mb-2">Opportunities</h2>
            <div className="text-sm text-zinc-300">Total Missed: <span className="font-bold">{data.opportunities.totalMissed}</span></div>
            <div className="text-xs text-zinc-400 mt-2">Count: {data.opportunities.count}</div>
          </div>
          <div className="rounded-xl border border-green-400/20 bg-neutral-900/40 p-3 flex flex-col min-h-[220px]">
            <h2 className="text-lg font-semibold text-green-400 mb-2">Goals</h2>
            <div className="text-sm text-zinc-300">Active: <span className="font-bold">{data.goals.active}</span></div>
            <div className="text-sm text-zinc-300">Completed: <span className="font-bold">{data.goals.completed}</span></div>
            <div className="mt-2">
              <div className="text-xs text-zinc-400 mb-1">Details:</div>
              <ul className="space-y-1">
                {data.goals.details.map((g, i) => (
                  <li key={i} className="rounded bg-green-900/20 px-2 py-1 text-xs text-green-200">
                    {g.name} <span className="text-zinc-400">({g.status})</span> <span className="text-emerald-400">{Math.round(g.progress)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-xl border border-cyan-400/20 bg-neutral-900/40 p-3 flex flex-col min-h-[220px]">
            <h2 className="text-lg font-semibold text-cyan-400 mb-2">Habits</h2>
            <div className="text-sm text-zinc-300">Count: <span className="font-bold">{data.habits.count}</span></div>
            <div className="text-sm text-zinc-300">Max Streak: <span className="font-bold">{data.habits.maxStreak}</span></div>
            <BadgeList badges={data.habits.habitNames || []} />
          </div>
        </div>
        {/* Insights */}
  <div className="rounded-xl border border-white/10 bg-white/5 p-4 mt-4">
          <h2 className="text-lg font-semibold text-white mb-4">Insights</h2>
          {data.insights.length === 0 ? (
            <div className="text-zinc-400">No insights yet.</div>
          ) : (
            <ul className="space-y-3">
              {data.insights.map((i, idx) => (
                <li key={idx} className="rounded-lg border border-white/10 bg-neutral-900/60 p-3">
                  <div className="font-bold text-emerald-400 mb-1">{i.title}</div>
                  <div className="text-xs text-zinc-300 mb-1">{i.type}</div>
                  <div className="text-sm text-zinc-200">{i.message}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {/* News Sidebar */}
      <NewsSidebar news={news} />
    </div>
  );
}
