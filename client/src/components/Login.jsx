import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setError("");
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, data);
      const token = res?.data?.token;
      if (token) {
        localStorage.setItem("token", token);
        navigate(`/opportunity`, { replace: true });
      } else {
        setError("Invalid response from server");
      }
    } catch (e) {
      setError(e?.response?.data?.msg || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-neutral-900/60 p-6 backdrop-blur">
        <h1 className="mb-6 text-xl font-semibold text-zinc-100">Login</h1>
        {error ? (
          <div className="mb-4 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        ) : null}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Email</label>
            <input
              type="email"
              className="w-full rounded-md border border-white/10 bg-neutral-950 px-3 py-2 text-zinc-100 outline-none focus:border-emerald-500/40"
              {...register("email", { required: "Email is required" })}
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Password</label>
            <input
              type="password"
              className="w-full rounded-md border border-white/10 bg-neutral-950 px-3 py-2 text-zinc-100 outline-none focus:border-emerald-500/40"
              {...register("password", { required: "Password is required" })}
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-400">
          No account? <Link to="/register" className="text-emerald-400 hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}





