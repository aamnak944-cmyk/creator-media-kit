"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Copy,
  Check,
  Inbox,
  ArrowLeft,
  Lock,
  ExternalLink,
  Tag,
} from "lucide-react";
import CelestialNavbar from "@/components/CelestialNavbar";
import {
  getCurrentUser,
  getDealsForCreator,
  markAllDealsRead,
  type CreatorProfile,
  type DealInquiry,
  type DealTag,
} from "@/lib/platformStore";

type FilterTab = "All" | DealTag;
const FILTER_TABS: FilterTab[] = ["All", "Sponsorship", "Brand Deal", "Collaboration"];

export default function DealsInboxPage() {
  const router = useRouter();
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [deals, setDeals] = useState<DealInquiry[]>([]);
  const [newlyReadIds, setNewlyReadIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDealsInbox() {
      const user = await getCurrentUser();
      if (!active) return;

      if (!user) {
        router.push("/login");
        return;
      }

      setCreator(user);

      const creatorDeals = await getDealsForCreator(user.handle);
      if (!active) return;
      setDeals(creatorDeals);

      const unreadIds = creatorDeals.filter((d) => !d.isRead).map((d) => d.id);
      if (unreadIds.length > 0) {
        setNewlyReadIds(unreadIds);
        await markAllDealsRead(user.handle);
      }
    }

    loadDealsInbox();
    return () => {
      active = false;
    };
  }, [router]);

  const buildPreFilledMailto = (deal: DealInquiry) => {
    if (!creator) return "#";

    const subject = encodeURIComponent(
      `Re: ${deal.tag} Inquiry for ${creator.displayName} (@${creator.handle})`
    );

    const body = encodeURIComponent(
      `Hi ${deal.senderName},\n\n` +
        `Thank you for reaching out regarding a ${deal.tag.toLowerCase()} opportunity (${deal.budgetOrOffer}).\n\n` +
        `My current availability status is "${creator.statusText}". I'd love to discuss deliverables, timeline, and next steps.\n\n` +
        `Best regards,\n` +
        `${creator.displayName}\n` +
        `${creator.youtubeChannelUrl}`
    );

    return `mailto:${deal.senderEmail}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async (deal: DealInquiry) => {
    try {
      await navigator.clipboard.writeText(deal.senderEmail);
      setCopiedId(deal.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(deal.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  if (!creator) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-zinc-400">
        Loading Deals Inbox...
      </div>
    );
  }

  if (creator.plan === "free") {
    return (
      <div className="min-h-screen">
        <CelestialNavbar unreadDealsCount={0} />
        <main className="mx-auto max-w-lg px-4 py-24 text-center">
          <div className="rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-8 backdrop-blur-md">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#07070C] text-[#B8D4F0]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-border-sm mt-4 text-xl font-bold text-[#F4F6FA]">
              Deals Inbox Requires Pro (₹499/mo)
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Upgrade your account in Creator Studio to publish your{" "}
              <span className="text-[#F4F6FA]">@{creator.handle}</span> hub and receive Sponsorship,
              Brand Deal, and Collaboration requests.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-5 py-3 text-xs font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0]"
            >
              Return to Creator Studio
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const filteredDeals =
    activeTab === "All" ? deals : deals.filter((deal) => deal.tag === activeTab);

  return (
    <div className="min-h-screen pb-20">
      <CelestialNavbar unreadDealsCount={0} />

      <main className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-12">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-6 backdrop-blur-md sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-[#B8D4F0]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Creator Studio</span>
              </Link>
              <span>/</span>
              <span>@{creator.handle}</span>
            </div>
            <h1 className="text-border-sm mt-2 text-2xl font-bold tracking-tight text-[#F4F6FA] sm:text-3xl">
              Deals & Collaborations Inbox
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Requests submitted through your public media kit appear here. Reply in one click with
              a pre-filled email.
            </p>
          </div>

          <Link
            href={`/${creator.handle}`}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-[#07070C] px-4 py-2.5 text-xs font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0]/50 hover:text-[#B8D4F0] sm:self-auto"
          >
            <span>Open Public Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Tag Filter Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const count =
              tab === "All" ? deals.length : deals.filter((d) => d.tag === tab).length;
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "border-[#B8D4F0] bg-[#B8D4F0] text-[#050508]"
                    : "border-white/12 bg-[#0B0B12]/85 text-zinc-300 hover:border-white/25 hover:text-[#F4F6FA]"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive ? "bg-[#050508]/15 text-[#050508]" : "bg-white/10 text-zinc-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Deals List */}
        {filteredDeals.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/12 bg-[#0B0B12]/90 p-12 text-center backdrop-blur-md">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#07070C] text-[#B8D4F0]">
              <Inbox className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#F4F6FA]">
              {activeTab === "All"
                ? "No deal requests yet"
                : `No ${activeTab.toLowerCase()} inquiries yet`}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-zinc-400">
              Share your public hub link (<span className="text-[#B8D4F0]">/{creator.handle}</span>
              ) in your YouTube video descriptions so sponsors and creators can reach out.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredDeals.map((deal) => {
              const isNew = newlyReadIds.includes(deal.id);

              return (
                <article
                  key={deal.id}
                  className={`rounded-2xl border p-6 backdrop-blur-md transition ${
                    isNew
                      ? "border-[#A88BEB]/50 bg-[#0B0B12]"
                      : "border-white/12 bg-[#0B0B12]/85"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#A88BEB]/40 bg-[#321659]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#B8D4F0]">
                          <Tag className="h-3 w-3" />
                          <span>{deal.tag}</span>
                        </span>

                        {isNew && (
                          <span className="rounded-full bg-[#8C2346] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F4F6FA]">
                            New
                          </span>
                        )}

                        <span className="text-xs text-zinc-500">{deal.createdAt}</span>
                      </div>

                      <h3 className="mt-2.5 text-lg font-bold text-[#F4F6FA]">{deal.senderName}</h3>
                      <p className="text-xs text-zinc-400">{deal.senderEmail}</p>
                    </div>

                    {/* Pre-Filled Email Back & Copy Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(deal)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#07070C] px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-[#B8D4F0]/50 hover:text-[#F4F6FA]"
                      >
                        {copiedId === deal.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#B8D4F0]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-zinc-400" />
                            <span>Copy Email</span>
                          </>
                        )}
                      </button>

                      <a
                        href={buildPreFilledMailto(deal)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-4 py-2.5 text-xs font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Email Back</span>
                      </a>
                    </div>
                  </div>

                  {/* Offer & Message Body */}
                  <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#07070C] p-4">
                    <div className="text-xs font-medium text-[#B8D4F0]">
                      Offer / Scope: <span className="text-[#F4F6FA]">{deal.budgetOrOffer}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                      {deal.message}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}