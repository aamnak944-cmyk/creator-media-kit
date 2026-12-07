"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  Loader2,
  CheckCircle2,
  Lock,
  ExternalLink,
  Inbox,
  LogOut,
  Save,
  BarChart3,
  Globe2,
  Users2,
} from "lucide-react";
import CelestialNavbar from "@/components/CelestialNavbar";
import {
  getCurrentUser,
  getDealsForCreator,
  saveCreator,
  setCurrentUserHandle,
  type CreatorProfile,
} from "@/lib/platformStore";

const STATUS_PRESETS = [
  "Open for Q1 Brand Deals",
  "Taking Collab Requests",
  "Open for Sponsored Videos & Shorts",
  "Booked Until Next Month",
];

export default function CreatorDashboardPage() {
  const router = useRouter();
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [unreadDeals, setUnreadDeals] = useState(0);

  const [extracting, setExtracting] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiError, setAiError] = useState("");

  const [statusText, setStatusText] = useState("");
  const [bio, setBio] = useState("");
  const [rateMidroll, setRateMidroll] = useState(0);
  const [rateDedicated, setRateDedicated] = useState(0);
  const [rateShort, setRateShort] = useState(0);
  const [saving, setSaving] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const user = await getCurrentUser();
      if (!active) return;

      if (!user) {
        router.push("/login");
        return;
      }

      setCreator(user);
      setStatusText(user.statusText);
      setBio(user.bio);
      setRateMidroll(user.rateMidrollInr);
      setRateDedicated(user.rateDedicatedInr);
      setRateShort(user.rateShortInr);

      const deals = await getDealsForCreator(user.handle);
      if (active) {
        setUnreadDeals(deals.filter((d) => !d.isRead).length);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [router]);

  const handleScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !creator) return;

    setExtracting(true);
    setAiMessage("");
    setAiError("");

    try {
      const formData = new FormData();
      formData.append("screenshot", file);

      const res = await fetch("/api/extract-demographics", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze screenshot.");
      }

      const updatedCreator: CreatorProfile = {
        ...creator,
        demographics: {
          ageBreakdown: data.demographics.ageBreakdown || [],
          topGeographies: data.demographics.topGeographies || [],
          genderSplit: data.demographics.genderSplit || [],
          primaryDevice: data.demographics.primaryDevice || "YouTube Studio Verified",
        },
      };

      await saveCreator(updatedCreator);
      setCreator(updatedCreator);
      setAiMessage("Demographics extracted from your screenshot and saved to your cloud profile.");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not process screenshot.");
    } finally {
      setExtracting(false);
    }
  };

  const handleSaveProSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creator) return;

    setSaving(true);
    try {
      const updated: CreatorProfile = {
        ...creator,
        statusText: statusText.trim() || "Open for Sponsorships",
        bio: bio.trim(),
        rateMidrollInr: Number(rateMidroll) || 0,
        rateDedicatedInr: Number(rateDedicated) || 0,
        rateShortInr: Number(rateShort) || 0,
      };

      await saveCreator(updated);
      setCreator(updated);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleUpgradeToPro = async () => {
    if (!creator) return;
    setUpgrading(true);
    try {
      const upgraded: CreatorProfile = {
        ...creator,
        plan: "pro",
        statusText: "Open for Sponsorships & Brand Deals",
      };
      await saveCreator(upgraded);
      setCreator(upgraded);
      setStatusText(upgraded.statusText);
    } finally {
      setUpgrading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUserHandle(null);
    router.push("/login");
  };

  if (!creator) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
        Loading Creator Studio...
      </div>
    );
  }

  const hasDemographics =
    creator.demographics.ageBreakdown.length > 0 ||
    creator.demographics.topGeographies.length > 0 ||
    creator.demographics.genderSplit.length > 0;

  return (
    <div className="min-h-screen pb-20">
      <CelestialNavbar unreadDealsCount={unreadDeals} />

      <main className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-12">
        {/* Top Creator Identity Bar */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {creator.avatarUrl ? (
              <img
                src={creator.avatarUrl}
                alt={creator.displayName}
                className="h-14 w-14 rounded-xl border border-white/15 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#B8D4F0]/35 bg-[#07070C] text-lg font-bold text-[#F4F6FA]">
                {creator.displayName.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-border-sm text-xl font-bold text-[#F4F6FA] sm:text-2xl">
                  {creator.displayName}
                </h1>
                <span className="rounded-full border border-[#A88BEB]/40 bg-[#321659]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B8D4F0]">
                  {creator.plan === "pro" ? "Pro Hub (₹499/mo)" : "Free Plan"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">@{creator.handle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {creator.plan === "pro" && (
              <>
                <Link
                  href={`/${creator.handle}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#07070C] px-3.5 py-2 text-xs font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0]/50 hover:text-[#B8D4F0]"
                >
                  <span>View Public Hub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/deals"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#07070C] px-3.5 py-2 text-xs font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0]/50 hover:text-[#B8D4F0]"
                >
                  <Inbox className="h-3.5 w-3.5 text-[#B8D4F0]" />
                  <span>Deals ({unreadDeals})</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#07070C] px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-[#8C2346]/60 hover:text-[#F4F6FA]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* SECTION 1: Audience Demographics Scanner */}
        <section className="mt-8 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8">
          <div>
            <h2 className="text-border-sm text-lg font-semibold text-[#F4F6FA] sm:text-xl">
              Audience Demographics Scanner
            </h2>
            <p className="mt-1.5 inline-block rounded-lg border border-white/10 bg-[#07070C]/80 px-3 py-1.5 text-xs text-zinc-300">
              Upload a screenshot of{" "}
              <strong className="text-[#F4F6FA]">YouTube Studio → Analytics → Audience</strong> to
              extract your Age, Country, and Gender charts.
            </p>
          </div>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#07070C] p-7 text-center transition hover:border-[#B8D4F0]/50">
            {extracting ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-[#B8D4F0]" />
                <span className="mt-2.5 text-sm font-medium text-[#F4F6FA]">
                  Reading YouTube Studio charts...
                </span>
              </>
            ) : (
              <>
                <UploadCloud className="h-7 w-7 text-[#B8D4F0]" />
                <span className="mt-2.5 text-sm font-medium text-[#F4F6FA]">
                  Click to upload YouTube Studio Audience screenshot
                </span>
                <span className="mt-1 text-xs text-zinc-500">PNG, JPG, or WEBP</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleScreenshotUpload}
              disabled={extracting}
              className="hidden"
            />
          </label>

          {aiMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#B8D4F0]/35 bg-[#321659]/30 px-4 py-2.5 text-xs text-[#F4F6FA]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
              <span>{aiMessage}</span>
            </div>
          )}

          {aiError && (
            <p className="mt-4 rounded-xl border border-[#8C2346]/60 bg-[#07070C] px-4 py-2.5 text-xs text-[#F4F6FA]">
              {aiError}
            </p>
          )}

          {hasDemographics ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Age */}
              <div className="rounded-xl border border-white/[0.08] bg-[#07070C] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <BarChart3 className="h-3.5 w-3.5 text-[#B8D4F0]" />
                  <span>Age Distribution</span>
                </div>
                <div className="space-y-3">
                  {creator.demographics.ageBreakdown.map((item) => (
                    <div key={item.label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-zinc-300">{item.label}</span>
                        <span className="font-semibold text-[#F4F6FA]">{item.percentage}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#B8D4F0]"
                          style={{ width: `${Math.min(100, item.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geographies */}
              <div className="rounded-xl border border-white/[0.08] bg-[#07070C] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Globe2 className="h-3.5 w-3.5 text-[#B8D4F0]" />
                  <span>Top Geographies</span>
                </div>
                <div className="space-y-3">
                  {creator.demographics.topGeographies.map((geo) => (
                    <div key={geo.label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-zinc-300">{geo.label}</span>
                        <span className="font-semibold text-[#F4F6FA]">{geo.percentage}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#B8D4F0]"
                          style={{ width: `${Math.min(100, geo.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gender */}
              <div className="rounded-xl border border-white/[0.08] bg-[#07070C] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Users2 className="h-3.5 w-3.5 text-[#B8D4F0]" />
                  <span>Gender Split</span>
                </div>
                <div className="space-y-3">
                  {creator.demographics.genderSplit.map((g) => (
                    <div key={g.label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-zinc-300">{g.label}</span>
                        <span className="font-semibold text-[#F4F6FA]">{g.percentage}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#B8D4F0]"
                          style={{ width: `${Math.min(100, g.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#07070C]/80 p-5 text-center text-xs text-zinc-400">
              No demographics scanned yet. Upload your YouTube Studio Audience screenshot above to
              populate your charts.
            </div>
          )}
        </section>

        {/* SECTION 2: Pro Creator Hub Controls */}
        <section className="mt-8 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8">
          {creator.plan === "free" ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#07070C] text-[#B8D4F0]">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-border-sm mt-4 text-lg font-bold text-[#F4F6FA]">
                Publish Your Public Media Kit & Deals Hub
              </h2>
              <p className="mt-2 max-w-lg rounded-xl border border-white/10 bg-[#07070C]/80 px-4 py-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                You are currently on the <strong className="text-[#F4F6FA]">Free Plan</strong>{" "}
                (Audience Analytics only). Upgrade to{" "}
                <strong className="text-[#B8D4F0]">Pro (₹499/mo)</strong> to publish your
                searchable <span className="text-[#F4F6FA]">@{creator.handle}</span> page, display
                your availability status, and receive Sponsorship, Brand Deal & Collab inquiries.
              </p>
              <button
                type="button"
                disabled={upgrading}
                onClick={handleUpgradeToPro}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-6 py-3 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
              >
                {upgrading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Upgrade to Pro Hub (₹499/mo)</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveProSettings} className="space-y-6">
              <div className="flex flex-col justify-between gap-2 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-border-sm text-lg font-semibold text-[#F4F6FA] sm:text-xl">
                    Public Hub Status & Sponsorship Rates
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Controls what sponsors and creators see when they visit{" "}
                    <span className="font-medium text-[#B8D4F0]">@{creator.handle}</span>.
                  </p>
                </div>

                {savedToast && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8D4F0]/40 bg-[#321659]/40 px-3 py-1 text-xs font-medium text-[#F4F6FA]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B8D4F0]" />
                    Saved to Cloud
                  </span>
                )}
              </div>

              <div>
                <label className="mb-2 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                  Live Availability Status (Displayed Publicly on Your Page)
                </label>
                <input
                  type="text"
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  placeholder="Open for Q1 Brand Deals"
                  className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {STATUS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setStatusText(preset)}
                      className="rounded-full border border-white/12 bg-[#07070C] px-3 py-1 text-[11px] text-zinc-300 transition hover:border-[#B8D4F0]/50 hover:text-[#F4F6FA]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                  Channel Pitch / Bio for Sponsors
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-2.5 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    60s Integration Rate (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rateMidroll}
                    onChange={(e) => setRateMidroll(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-2.5 text-sm text-[#F4F6FA] focus:border-[#B8D4F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    Dedicated Video Rate (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rateDedicated}
                    onChange={(e) => setRateDedicated(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-2.5 text-sm text-[#F4F6FA] focus:border-[#B8D4F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    YouTube Short Rate (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={rateShort}
                    onChange={(e) => setRateShort(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-2.5 text-sm text-[#F4F6FA] focus:border-[#B8D4F0] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-6 py-3 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{saving ? "Saving..." : "Save Public Hub Settings"}</span>
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}