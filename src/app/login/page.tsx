"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Shield, Sparkles, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BRAND } from "@/config/brand";

function getSafeNextPath(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const { signIn, signUp, signInWithGoogle, signInDemoRole, mode } = useAuth();

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const redirectAfterAuth = (role: "student" | "admin") => {
    if (nextPath) {
      router.push(nextPath);
      return;
    }
    router.push(role === "admin" ? "/admin" : "/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const profile =
        tab === "login"
          ? await signIn(email, password)
          : await signUp({ name, email, password, college, phone });
      redirectAfterAuth(profile.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      const profile = await signInWithGoogle();
      redirectAfterAuth(profile.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async (role: "student" | "admin") => {
    setBusy(true);
    try {
      await signInDemoRole(role);
      redirectAfterAuth(role);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-slate-50 py-8 px-4">
      <div className="mx-auto max-w-md">
        <div className="text-center mb-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
            <Sparkles className="h-5 w-5 text-indigo-300" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            {tab === "login" ? `Sign in to ${BRAND.name}` : `Create your ${BRAND.name} account`}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Access your Offer Letter, registration details, project submissions &amp; certificates.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setError("");
              }}
              className={`rounded-lg py-2 transition ${
                tab === "login" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setError("");
              }}
              className={`rounded-lg py-2 transition ${
                tab === "signup" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                minLength={mode === "firebase" ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "firebase" ? "Min 6 characters" : "Any password in preview mode"}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            {tab === "signup" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">College</label>
                  <input
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="Institute name"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {tab === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {mode === "firebase" && (
            <>
              <div className="relative text-center text-xs text-slate-400">
                <span className="bg-white px-2 relative z-10">or</span>
                <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" />
              </div>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-60"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}

          {mode === "preview" && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Preview Mode Quick Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemo("student")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-indigo-50 transition"
                >
                  <User className="h-3.5 w-3.5 text-indigo-600" />
                  Demo Student
                </button>
                <button
                  type="button"
                  onClick={() => handleDemo("admin")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  Demo Admin
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Want to browse internships first?{" "}
          <Link href="/internships" className="font-bold text-indigo-600 hover:underline">
            Explore tracks
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
