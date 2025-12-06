import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const navLinkBase = "px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200";
const active = "text-emerald-400 bg-white/5 shadow-sm shadow-emerald-400/20";
const inactive = "text-zinc-400 hover:text-zinc-200 hover:bg-white/5";

export default function Navbar() {

  const navigate = useNavigate();
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-900/70 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center justify-between">
          {/*App Name */}
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 animate-pulse" />
            <span className="text-sm font-semibold tracking-wide bg-gradient-to-r from-emerald-400 to-green-300 bg-clip-text text-transparent">
              FinWise
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1 md:gap-2">
            <NavLink
              to="/dashboard/full"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Dashboard
            </NavLink>
              <NavLink
              to="/investment"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Investment
            </NavLink>
            <NavLink
              to="/income"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Income
            </NavLink>
            
            <NavLink
              to="/opportunity"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Opportunity
            </NavLink>
            <NavLink
              to="/goals"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Goals
            </NavLink>
            
            <NavLink
              to="/habits"
              className={({ isActive }) =>
                `${navLinkBase} ${isActive ? active : inactive}`
              }
            >
              Habits
            </NavLink>
            

            {/* Auth Section */}
            {!token ? (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `${navLinkBase} ${isActive ? active : inactive}`
                  }
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `${navLinkBase} ${isActive ? active : inactive}`
                  }
                >
                  Register
                </NavLink>
              </>
            ) : (
              <button
                onClick={handleLogout}
                className={`${navLinkBase} ${inactive} hover:text-red-400`}
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
