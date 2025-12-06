import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import InvestmentPage from "./components/InvestmentPage";
import IncomeOptimizer from "./components/IncomeOptimizer";
import OpportunityOptimizer from "./components/OpportunityOptimizer";
import Login from "./components/Login";
import Register from "./components/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardFull from "./components/DashboardFull";
import Goals from "./components/Goals";
import HabitTracker from "./components/HabitTracker";
import axios from 'axios';

export default function App() {
  axios.interceptors.response.use(response => response,
    error => {
      if(error.response && error.response.status === 401){
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
      }
  );
  
  return (
    <BrowserRouter>
      <div
        className="relative min-h-screen overflow-hidden"
        style={{
          background:
            `radial-gradient(circle at top left, rgba(0, 255, 157, 0.05), transparent),\n            radial-gradient(circle at bottom right, rgba(255, 255, 255, 0.05), transparent),\n            #0f0f0f`,
        }}
      >
        {/* Subtle animated background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-20">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute h-px w-[140%] -left-10 bg-gradient-to-r from-transparent via-zinc-500/30 to-transparent animate-pulse"
                style={{ top: `${i * 8}%`, animationDelay: `${i * 0.25}s` }}
              />
            ))}
          </div>
          <div className="absolute inset-0 opacity-30">
            {[...Array(18)].map((_, i) => (
              <div
                key={i}
                className="absolute w-px h-[140%] -top-10 bg-gradient-to-b from-transparent via-zinc-500/20 to-transparent animate-pulse"
                style={{ left: `${i * 6}%`, animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
          {[...Array(18)].map((_, i) => (
            <div
              key={i}
              className="absolute size-1 rounded-full bg-emerald-400/30 animate-ping"
              style={{
                top: `${(i * 137) % 100}%`,
                left: `${(i * 89) % 100}%`,
                animationDelay: `${i * 0.35}s`,
                animationDuration: "3.5s",
              }}
            />
          ))}
        </div>


        <Navbar />

        <main className="relative z-10 mx-auto max-w-7xl px-4 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard/full" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard/full" element={<ProtectedRoute><DashboardFull /></ProtectedRoute>} />
            <Route path="/income" element={<ProtectedRoute><IncomeOptimizer /></ProtectedRoute>} />
            <Route path="/opportunity" element={<ProtectedRoute><OpportunityOptimizer /></ProtectedRoute>} />
            <Route path="/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
            <Route path="/investment" element={<ProtectedRoute><InvestmentPage /></ProtectedRoute>} />
            
            <Route path="/habits" element={<ProtectedRoute><HabitTracker /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/opportunity" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}