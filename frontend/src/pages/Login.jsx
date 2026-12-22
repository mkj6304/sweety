
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // Authenticate and update the shared AuthContext.
      await login(email.trim().toLowerCase(), password);

      // Navigate only after the user session is verified.
      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-slate-50">
      {/* Left panel */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-teal-600 p-12 text-white lg:flex">
        <div className="absolute -right-24 top-20 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <Activity size={25} />
          </div>
          <span className="text-2xl font-bold">sweety</span>
        </Link>

        <div className="relative max-w-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-200">
            Your health, organized
          </p>

          <h1 className="mt-5 text-5xl font-bold leading-tight">
            Every reading tells a story.
          </h1>

          <p className="mt-6 text-lg leading-8 text-teal-100">
            Keep your glucose records organized, review your reports,
            and explore your health patterns in one place.
          </p>
        </div>

        <p className="relative text-sm text-teal-200">
          Sweety · Health tracking and intelligence
        </p>
      </section>

      {/* Login form */}
      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 lg:hidden"
          >
            <span className="rounded-xl bg-teal-700 p-2 text-white">
              <Activity size={22} />
            </span>
            <span className="text-xl font-bold text-slate-900">
              sweety
            </span>
          </Link>

          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
              Welcome back
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
              Sign in to Sweety
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Enter your account details to access your health dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
                <Mail size={18} className="text-slate-400" />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full border-0 bg-transparent px-3 py-3.5 text-sm outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100">
                <LockKeyhole size={18} className="text-slate-400" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full border-0 bg-transparent px-3 py-3.5 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  className="text-slate-400 hover:text-slate-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-5 py-3.5 font-semibold text-white shadow-lg shadow-teal-700/15 transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <Link
              to="/register"
              className="mb-4 block text-center text-sm font-medium text-slate-600 hover:text-teal-700"
            >
              Don't have an account? Create one
            </Link>

            <Link
              to="/"
              className="block text-center text-sm font-medium text-teal-700 hover:text-teal-900"
            >
              ← Back to homepage
            </Link>
          </div>

          <p className="mt-8 text-center text-xs leading-5 text-slate-400">
            Your health records are intended for personal tracking and
            informational purposes. Sweety is not a diagnostic tool.
          </p>

        </div>
      </section>
    </main>
  );
}
