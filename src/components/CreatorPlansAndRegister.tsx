"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, ArrowRight, Loader2 } from "lucide-react";
import {
  saveCreator,
  setCurrentUserHandle,
  type PlanTier,
} from "@/lib/platformStore";

export default function CreatorPlansAndRegister() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>("pro");
  const [channelUrl, setChannelUrl] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/link-channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelUrl }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not verify YouTube channel link.");
      }

      const ch = data.channel;

      await saveCreator({
        handle: ch.handle,
        displayName: ch.displayName,
        email: email.trim(),
        password,
        plan: selectedPlan,
        youtubeChannelUrl: ch.youtubeChannelUrl,
        youtubeChannelId: ch.youtubeChannelId,
        avatarUrl: ch.avatarUrl,
        bio: ch.bio,
        statusText:
          selectedPlan === "pro"
            ? "Open for Sponsorships & Brand Deals"
            : "Free Tier — Audience Analytics Only",
        subscribers: ch.subscribers,
        totalViews: ch.totalViews,
        videoCount: ch.videoCount,
        demographics: {
          ageBreakdown: [],
          topGeographies: [],
          genderSplit: [],
          primaryDevice: "",
        },
        rateMidrollInr: 0,
        rateDedicatedInr: 0,
        rateShortInr: 0,
      });

      setCurrentUserHandle(ch.handle);
      router.push("/dashboard");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="pricing" className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/12 bg-[#050508]/85 p-6 text-center backdrop-blur-md">
        <span className="inline-block rounded-full border border-[#B8D4F0]/30 bg-[#0B0B12] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B8D4F0]">
          Membership Tiers
        </span>
        <h2 className="text-border-sm mt-3 text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
          Inspect your demographics for free, or publish your full hub
        </h2>
        <p className="mt-2 text-sm text-zinc-300">
          Link your YouTube channel to extract your audience breakdown at no cost, or upgrade to
          publish your public @handle page and manage incoming sponsor inquiries.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* FREE PLAN */}
        <div
          onClick={() => setSelectedPlan("free")}
          className={`cursor-pointer rounded-2xl border p-6 backdrop-blur-md transition sm:p-8 ${
            selectedPlan === "free"
              ? "border-[#F4F6FA] bg-[#0B0B12]/95"
              : "border-white/12 bg-[#0B0B12]/80 hover:border-white/25"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="rounded-md border border-white/15 bg-[#07070C] px-2.5 py-1 text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Analytics Only
            </span>
            {selectedPlan === "free" && (
              <span className="rounded-full border border-[#F4F6FA]/40 bg-[#F4F6FA]/10 px-2.5 py-0.5 text-xs font-semibold text-[#F4F6FA]">
                Selected
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-4xl font-bold text-[#F4F6FA]">₹0</span>
            <span className="text-sm text-zinc-400">/ forever</span>
          </div>
          <p className="mt-2 rounded-lg border border-white/10 bg-[#07070C]/80 px-3 py-2 text-xs text-zinc-300">
            Read your YouTube Studio audience breakdown from a screenshot.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-zinc-200">
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#F4F6FA]" />
              <span>YouTube Studio Demographics Scanner</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#F4F6FA]" />
              <span>Age, Country & Gender Distribution Charts</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.05] bg-[#07070C]/40 px-3 py-2 text-zinc-500">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Public searchable @handle Media Kit page</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.05] bg-[#07070C]/40 px-3 py-2 text-zinc-500">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Brand Deals Inbox, Notifications & Live Status</span>
            </li>
          </ul>
        </div>

        {/* PRO MONTHLY PLAN */}
        <div
          onClick={() => setSelectedPlan("pro")}
          className={`cursor-pointer rounded-2xl border p-6 backdrop-blur-md transition sm:p-8 ${
            selectedPlan === "pro"
              ? "border-[#B8D4F0] bg-[#0B0B12]/95"
              : "border-white/12 bg-[#0B0B12]/80 hover:border-white/25"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="rounded-md border border-[#A88BEB]/40 bg-[#321659]/50 px-2.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#B8D4F0]">
              Full Creator Hub
            </span>
            {selectedPlan === "pro" && (
              <span className="rounded-full border border-[#B8D4F0]/40 bg-[#B8D4F0]/15 px-2.5 py-0.5 text-xs font-semibold text-[#B8D4F0]">
                Selected
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-4xl font-bold text-[#F4F6FA]">₹499</span>
            <span className="text-sm text-zinc-400">/ month</span>
          </div>
          <p className="mt-2 rounded-lg border border-white/10 bg-[#07070C]/80 px-3 py-2 text-xs text-zinc-300">
            Publish your media kit page, display your availability, and manage sponsor deals.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-zinc-100">
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
              <span>Unlimited Demographics Syncs</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
              <span>Public Searchable Page (@yourhandle) + Live Status</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
              <span>Receive Sponsorship, Brand Deal & Collab Requests</span>
            </li>
            <li className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#07070C]/60 px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
              <span>Notifications + Dedicated Deals Inbox & 1-Click Email</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Registration Form */}
      <div
        id="register"
        className="mt-10 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-[#F4F6FA]">
              Link Your YouTube Channel & Register
            </h3>
            <p className="mt-1 text-xs text-zinc-300">
              Channel name, handle, and avatar are pulled automatically • Selected:{" "}
              <span className="rounded border border-[#B8D4F0]/35 bg-[#07070C] px-2 py-0.5 font-semibold text-[#B8D4F0]">
                {selectedPlan === "pro" ? "Pro (₹499/mo)" : "Free (₹0/mo)"}
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSelectedPlan("free")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                selectedPlan === "free"
                  ? "border-[#F4F6FA] bg-[#F4F6FA] text-[#050508]"
                  : "border-white/15 bg-[#07070C] text-zinc-300 hover:border-white/30"
              }`}
            >
              Free (₹0)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPlan("pro")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                selectedPlan === "pro"
                  ? "border-[#B8D4F0] bg-[#B8D4F0] text-[#050508]"
                  : "border-white/15 bg-[#07070C] text-zinc-300 hover:border-white/30"
              }`}
            >
              Pro (₹499/mo)
            </button>
          </div>
        </div>

        <form onSubmit={handleRegister} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
              YouTube Channel Link or @Handle *
            </label>
            <input
              type="text"
              required
              value={channelUrl}
              onChange={(e) => setChannelUrl(e.target.value)}
              placeholder="https://www.youtube.com/@yourchannel"
              className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
              Business Email (for Sponsor Replies) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@channel.com"
              className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
              Create Password *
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

          {errorMsg && (
            <p className="rounded-xl border border-[#8C2346]/60 bg-[#07070C] px-4 py-2.5 text-xs text-[#F4F6FA] sm:col-span-2">
              {errorMsg}
            </p>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving to Cloud Database...</span>
                </>
              ) : (
                <>
                  <span>
                    {selectedPlan === "pro"
                      ? "Link Channel & Activate Pro (₹499/mo)"
                      : "Link Channel & Start Free"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}