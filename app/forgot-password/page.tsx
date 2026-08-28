"use client";

import Link from "next/link";
import { useState } from "react";
import { isValidEmail } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to process request.");
      }

      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.15),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(148,163,184,0.15),_transparent_35%)]" />
      <form onSubmit={submit} className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl sm:p-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20">
            S
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-white">ShopEase</p>
            <p className="text-xs text-slate-400">Modern shopping made simple</p>
          </div>
        </div>

        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white">Forgot Password?</h1>
        <p className="mt-2 text-sm text-slate-400">Enter your email address and we will help you reset your password.</p>

        {!sent ? (
          <>
            <div className="mt-8 space-y-5">
              <label className="text-sm font-medium text-slate-300">
                Email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </label>
            </div>

            {error && (
              <p className="mt-5 rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{error}</p>
            )}

            <button
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-400"
              type="submit"
            >
              {submitting ? "Sending..." : "Send Reset Link"}
            </button>
          </>
        ) : (
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-400">
            If an account exists with this email, password reset instructions have been generated.
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          <Link className="font-semibold text-amber-400 transition hover:text-amber-300" href="/login">Back to Login</Link>
        </p>
      </form>
    </main>
  );
}
