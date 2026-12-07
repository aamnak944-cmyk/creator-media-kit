"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ExternalLink,
  BarChart3,
  Globe2,
  Users2,
  Send,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Plus,
  Minus,
  Loader2,
} from "lucide-react";
import CelestialNavbar from "@/components/CelestialNavbar";
import {
  addDealInquiry,
  findCreatorByHandle,
  getCurrentUser,
  getDealsForCreator,
  type CreatorProfile,
  type DealTag,
} from "@/lib/platformStore";

const DEAL_TAGS: DealTag[] = ["Sponsorship", "Brand Deal", "Collaboration"];

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function PublicCreatorHubContent() {
  const params = useParams<{ handle: string }>();
  const rawHandle = decodeURIComponent(params?.handle || "");

  const [creator, setCreator] = useState<CreatorProfile | null | undefined>(undefined);
  const [unreadDeals, setUnreadDeals] = useState(0);

  const [qtyMidroll, setQtyMidroll] = useState(1);
  const [qtyDedicated, setQtyDedicated] = useState(0);
  const [qtyShort, setQtyShort] = useState(0);

  const [selectedTag, setSelectedTag] = useState<DealTag>("Sponsorship");
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [budgetOrOffer, setBudgetOrOffer] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCreatorHub() {
      const found = await findCreatorByHandle(rawHandle);
      if (!active) return;
      setCreator(found ?? null);

      if (found) {
        setQtyMidroll(found.rateMidrollInr > 0 ? 1 : 0);
        setQtyDedicated(found.rateMidrollInr === 0 && found.rateDedicatedInr > 0 ? 1 : 0);
        setQtyShort(
          found.rateMidrollInr === 0 && found.rateDedicatedInr === 0 && found.rateShortInr > 0
            ? 1
            : 0
        );
      }

      const loggedIn = await getCurrentUser();
      if (!active) return;
      if (loggedIn?.handle) {
        const deals = await getDealsForCreator(loggedIn.handle);
        if (active) {
          setUnreadDeals(deals.filter((d) => !d.isRead).length);
        }
      }
    }

    loadCreatorHub();
    return () => {
      active = false;
    };
  }, [rawHandle]);

  const handleSendDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creator || !senderName.trim() || !senderEmail.trim() || !message.trim()) return;

    setSending(true);
    setSendError("");

    try {
      await addDealInquiry({
        id: `deal-${Date.now()}`,
        creatorHandle: creator.handle,
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        tag: selectedTag,
        budgetOrOffer: budgetOrOffer.trim() || "Open to discussion",
        message: message.trim(),
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        isRead: false,
      });

      const loggedIn = await getCurrentUser();
      if (loggedIn && loggedIn.handle === creator.handle) {
        const updatedDeals = await getDealsForCreator(loggedIn.handle);
        setUnreadDeals(updatedDeals.filter((d) => !d.isRead).length);
      }

      setSentSuccess(true);
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Could not send request.");
    } finally {
      setSending(false);
    }
  };

  if (creator === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
        Loading creator profile...
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen">
        <CelestialNavbar unreadDealsCount={unreadDeals} />
        <main className="mx-auto max-w-lg px-4 py-24 text-center">
          <div className="rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-8 backdrop-blur-md">
            <h1 className="text-border-sm text-xl font-bold text-[#F4F6FA]">Creator Not Found</h1>
            <p className="mt-2 text-sm text-zinc-400">
              No YouTube creator is registered under{" "}
              <span className="text-[#F4F6FA]">@{rawHandle.replace(/^@+/, "")}</span> yet.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#07070C] px-4 py-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#B8D4F0]/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Search</span>
              </Link>
              <Link
                href="/#register"
                className="rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-4 py-2.5 text-xs font-semibold text-[#050508] hover:border-[#B8D4F0] hover:bg-[#B8D4F0]"
              >
                Claim This Handle
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (creator.plan === "free") {
    return (
      <div className="min-h-screen">
        <CelestialNavbar unreadDealsCount={unreadDeals} />
        <main className="mx-auto max-w-lg px-4 py-24 text-center">
          <div className="rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-8 backdrop-blur-md">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#07070C] text-[#B8D4F0]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-border-sm mt-4 text-xl font-bold text-[#F4F6FA]">
              {creator.displayName}
            </h1>
            <p className="text-xs text-zinc-500">@{creator.handle}</p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              This creator is currently using the Free Analytics tier and has not published their
              public sponsorship hub yet.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/"
                className="rounded-xl border border-white/15 bg-[#07070C] px-4 py-2.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#B8D4F0]/50"
              >
                Search Another Handle
              </Link>
              <Link
                href="/dashboard"
                className="rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-4 py-2.5 text-xs font-semibold text-[#050508] hover:border-[#B8D4F0] hover:bg-[#B8D4F0]"
              >
                Creator Dashboard
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const hasDemographics =
    creator.demographics.ageBreakdown.length > 0 ||
    creator.demographics.topGeographies.length > 0 ||
    creator.demographics.genderSplit.length > 0;

  const hasRates =
    creator.rateMidrollInr > 0 || creator.rateDedicatedInr > 0 || creator.rateShortInr > 0;

  const estimatedTotal =
    qtyMidroll * creator.rateMidrollInr +
    qtyDedicated * creator.rateDedicatedInr +
    qtyShort * creator.rateShortInr;

  const applyPackageToInquiry = () => {
    const parts: string[] = [];
    if (qtyMidroll > 0) parts.push(`${qtyMidroll}x 60s Integration`);
    if (qtyDedicated > 0) parts.push(`${qtyDedicated}x Dedicated Video`);
    if (qtyShort > 0) parts.push(`${qtyShort}x YouTube Short`);

    const summary =
      parts.length > 0
        ? `${parts.join(" + ")} — ${formatInr(estimatedTotal)}`
        : "Custom Sponsorship Package";

    setSelectedTag("Sponsorship");
    setBudgetOrOffer(summary);
    document.getElementById("send-deal")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen pb-20">
      <CelestialNavbar unreadDealsCount={unreadDeals} />

      <main className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-12">
        {/* 1. Creator Profile & Public Availability Status */}
        <section className="rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              {creator.avatarUrl ? (
                <img
                  src={creator.avatarUrl}
                  alt={creator.displayName}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-white/15 object-cover sm:h-20 sm:w-20"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#B8D4F0]/35 bg-[#07070C] text-xl font-bold text-[#F4F6FA] sm:h-20 sm:w-20">
                  {creator.displayName.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-border-sm text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
                    {creator.displayName}
                  </h1>
                  <a
                    href={creator.youtubeChannelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#07070C] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:border-[#B8D4F0]/50 hover:text-[#B8D4F0]"
                  >
                    <span>@{creator.handle}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Live Creator Status Pill */}
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#B8D4F0]/35 bg-[#321659]/45 px-3.5 py-1 text-xs font-medium text-[#B8D4F0]">
                  <span className="h-2 w-2 rounded-full bg-[#B8D4F0]" />
                  <span>{creator.statusText}</span>
                </div>

                {creator.bio && (
                  <p className="mt-4 max-w-2xl rounded-xl border border-white/[0.08] bg-[#07070C]/80 px-4 py-3 text-sm leading-relaxed text-zinc-300">
                    {creator.bio}
                  </p>
                )}
              </div>
            </div>

            <a
              href="#send-deal"
              className="shrink-0 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-5 py-3 text-center text-xs font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] sm:text-sm"
            >
              Send Deal Request
            </a>
          </div>

          {/* Channel Reach Strip */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-5">
            <div className="rounded-xl border border-white/[0.08] bg-[#07070C] px-4 py-3">
              <span className="block text-[11px] uppercase tracking-wider text-zinc-500">
                Subscribers
              </span>
              <span className="mt-0.5 block text-base font-bold text-[#F4F6FA] sm:text-lg">
                {creator.subscribers}
              </span>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#07070C] px-4 py-3">
              <span className="block text-[11px] uppercase tracking-wider text-zinc-500">
                Total Views
              </span>
              <span className="mt-0.5 block text-base font-bold text-[#F4F6FA] sm:text-lg">
                {creator.totalViews}
              </span>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#07070C] px-4 py-3">
              <span className="block text-[11px] uppercase tracking-wider text-zinc-500">
                Videos
              </span>
              <span className="mt-0.5 block text-base font-bold text-[#F4F6FA] sm:text-lg">
                {creator.videoCount}
              </span>
            </div>
          </div>
        </section>

        {/* 2. Audience Demographics */}
        <section className="mt-6 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
            <h2 className="text-border-sm text-lg font-semibold text-[#F4F6FA]">
              Verified Audience Demographics
            </h2>
            {creator.demographics.primaryDevice && (
              <span className="rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs text-zinc-400">
                {creator.demographics.primaryDevice}
              </span>
            )}
          </div>

          {hasDemographics ? (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {creator.demographics.ageBreakdown.length > 0 && (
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
              )}

              {creator.demographics.topGeographies.length > 0 && (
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
              )}

              {creator.demographics.genderSplit.length > 0 && (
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
              )}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.08] bg-[#07070C] p-5 text-center text-xs text-zinc-400">
              Audience demographics have not been uploaded by @{creator.handle} yet.
            </p>
          )}
        </section>

        {/* 3. Interactive Sponsorship Package Estimator */}
        {hasRates && (
          <section className="mt-6 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-border-sm text-lg font-semibold text-[#F4F6FA]">
                  Sponsorship Package Estimator
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Adjust deliverable quantities to calculate an instant campaign estimate.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#07070C] px-4 py-2 text-left sm:text-right">
                <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                  Estimated Total
                </span>
                <span className="text-xl font-bold text-[#B8D4F0] sm:text-2xl">
                  {formatInr(estimatedTotal)}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {creator.rateMidrollInr > 0 && (
                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07070C] p-5">
                  <div>
                    <span className="text-xs text-zinc-400">60-Second Integration</span>
                    <div className="mt-1.5 text-xl font-bold text-[#F4F6FA]">
                      {formatInr(creator.rateMidrollInr)}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                    <span className="text-[11px] text-zinc-500">Quantity</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQtyMidroll((q) => Math.max(0, q - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#F4F6FA]">
                        {qtyMidroll}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyMidroll((q) => q + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {creator.rateDedicatedInr > 0 && (
                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07070C] p-5">
                  <div>
                    <span className="text-xs text-zinc-400">Dedicated YouTube Video</span>
                    <div className="mt-1.5 text-xl font-bold text-[#F4F6FA]">
                      {formatInr(creator.rateDedicatedInr)}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                    <span className="text-[11px] text-zinc-500">Quantity</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQtyDedicated((q) => Math.max(0, q - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#F4F6FA]">
                        {qtyDedicated}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyDedicated((q) => q + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {creator.rateShortInr > 0 && (
                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07070C] p-5">
                  <div>
                    <span className="text-xs text-zinc-400">YouTube Short</span>
                    <div className="mt-1.5 text-xl font-bold text-[#F4F6FA]">
                      {formatInr(creator.rateShortInr)}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3">
                    <span className="text-[11px] text-zinc-500">Quantity</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQtyShort((q) => Math.max(0, q - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-[#F4F6FA]">
                        {qtyShort}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQtyShort((q) => q + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 text-zinc-300 hover:border-[#B8D4F0]/50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={applyPackageToInquiry}
                className="rounded-xl border border-[#B8D4F0]/45 bg-[#321659]/45 px-4 py-2.5 text-xs font-semibold text-[#F4F6FA] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] hover:text-[#050508]"
              >
                Use Package in Inquiry Below
              </button>
            </div>
          </section>
        )}

        {/* 4. Send Deal / Collaboration Inquiry */}
        <section
          id="send-deal"
          className="mt-6 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:p-8"
        >
          <h2 className="text-border-sm text-lg font-semibold text-[#F4F6FA] sm:text-xl">
            Reach Out to {creator.displayName}
          </h2>
          <p className="mt-1.5 inline-block rounded-lg border border-white/10 bg-[#07070C]/80 px-3 py-1.5 text-xs text-zinc-300">
            Select a category tag below—your request will notify @{creator.handle} directly in
            their Deals Inbox.
          </p>

          {sentSuccess ? (
            <div className="mt-6 rounded-xl border border-[#B8D4F0]/35 bg-[#321659]/30 p-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#B8D4F0]" />
              <h3 className="mt-3 text-base font-semibold text-[#F4F6FA]">
                {selectedTag} Request Sent
              </h3>
              <p className="mt-1 text-xs text-zinc-300">
                Your inquiry has been delivered to @{creator.handle}&apos;s dashboard notifications.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSentSuccess(false);
                  setMessage("");
                }}
                className="mt-4 rounded-lg border border-white/15 bg-[#07070C] px-4 py-2 text-xs font-medium text-[#F4F6FA] hover:border-[#B8D4F0]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendDeal} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                  Inquiry Category *
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {DEAL_TAGS.map((tag) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#B8D4F0] bg-[#B8D4F0] text-[#050508]"
                            : "border-white/12 bg-[#07070C] text-zinc-300 hover:border-white/25"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    Your Name / Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g., Arjun — Nova Studio"
                    className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    Reply Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                  Budget / Deliverable Offer
                </label>
                <input
                  type="text"
                  value={budgetOrOffer}
                  onChange={(e) => setBudgetOrOffer(e.target.value)}
                  placeholder="e.g., ₹45,000 for 60s mid-roll integration or Co-op video idea"
                  className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 inline-block rounded border border-white/10 bg-[#07070C] px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                  Campaign or Collaboration Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your campaign timeline, product link, or collaboration concept..."
                  className="w-full rounded-xl border border-white/12 bg-[#07070C] px-4 py-3 text-sm text-[#F4F6FA] placeholder-zinc-600 focus:border-[#B8D4F0] focus:outline-none"
                />
              </div>

              {sendError && (
                <p className="rounded-xl border border-[#8C2346]/60 bg-[#07070C] px-4 py-2.5 text-xs text-[#F4F6FA]">
                  {sendError}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-6 py-3.5 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{sending ? "Sending Request..." : `Send ${selectedTag} Request`}</span>
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}

export default function PublicCreatorHubPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
          Loading creator profile...
        </div>
      }
    >
      <PublicCreatorHubContent />
    </Suspense>
  );
}