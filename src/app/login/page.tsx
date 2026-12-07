"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, Loader2 } from "lucide-react";
import CelestialNavbar from "@/components/CelestialNavbar";
import { cleanHandle, findCreatorByHandle, setCurrentUserHandle } from "@/lib/platformStore";

export default function CreatorLoginPage() {
  const router = useRouter();
  const [handleInput, setHandleInput] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const creator = await findCreatorByHandle(handleInput);
      if (!creator) {
        setError(
          `No account found for "@${cleanHandle(handleInput)}". Register and link your channel first.`
        );
        return;
      }

      if (creator.password && creator.password !== password) {
        setError("Incorrect password. Please try again.");
        return;
      }

      setCurrentUserHandle(creator.handle);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <CelestialNavbar unreadDealsCount={0} />

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
        <div className="rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-7 backdrop-blur-md sm:p-9">
          <div className="border-b border-white/10 pb-5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#B8D4F0]/35 bg-[#07070C]">
              <span className="text-xs font-bold tracking-widest text-[#F4F6FA]">AA</span>
            </div>

            <h1 className="text-border-sm mt-4 text-2xl font-bold tracking-tight text-[#F4F6FA]">
              Creator Media Kit Login
            </h1>
            <p className="mt-2 rounded-lg border border-white/10 bg-[#07070C]/80 px-3 py-1.5 text-xs text-zinc-300">
              Sign in under <span className="font-semibold text-[#B8D4F0]">AA Studio</span> to
              manage your demographics, public status, and deals.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                Linked YouTube Handle
              </label>
              <input
                type="text"
                required
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder="@yourchannel"
                className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-[#8C2346]/60 bg-[#07070C] px-3 py-2 text-xs text-[#F4F6FA]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-5 py-3.5 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#07070C]/80 py-2.5 text-center text-xs text-zinc-400">
            Haven&apos;t linked your channel yet?{" "}
            <Link
              href="/#register"
              className="font-semibold text-[#B8D4F0] underline decoration-[#A88BEB] underline-offset-4 hover:text-[#F4F6FA]"
            >
              Register now
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}