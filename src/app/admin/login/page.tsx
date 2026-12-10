"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, ArrowLeft } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { COMPANY_INFO } from "@/config/company";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createBrowserSupabaseClient();

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setLoading(true);
    setError(null);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F2] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#101110]/10 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(16,17,16,0.16)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6C706A] hover:text-[#101110]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Website</span>
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#101110] text-white">
            <Lock className="h-4 w-4 text-[#DCE5D9]" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7B927B]">
              {COMPANY_INFO.brandName} Staff Portal
            </p>
            <h1 className="font-serif text-2xl font-normal text-[#101110]">
              Admin Sign In
            </h1>
          </div>
        </div>

        {!supabase ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            Supabase Auth is not configured yet. Add{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code>,
            then create an admin user in your Supabase Auth dashboard.
          </div>
        ) : (
          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain"
                className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-[#F5F5F2]/60 px-4 py-3 text-sm outline-none focus:border-[#7B927B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#6C706A]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#101110]/15 bg-[#F5F5F2]/60 px-4 py-3 text-sm outline-none focus:border-[#7B927B]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#101110] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B1D1B] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
