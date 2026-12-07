"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Inbox, LogIn, LayoutDashboard, Tag, ArrowRight } from "lucide-react";
import {
  getCurrentUser,
  getDealsForCreator,
  type CreatorProfile,
  type DealInquiry,
} from "@/lib/platformStore";

interface CelestialNavbarProps {
  unreadDealsCount?: number;
}

export default function CelestialNavbar({ unreadDealsCount }: CelestialNavbarProps) {
  const [currentUser, setCurrentUser] = useState<CreatorProfile | null>(null);
  const [deals, setDeals] = useState<DealInquiry[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;

    async function loadNavbarData() {
      const user = await getCurrentUser();
      if (!active) return;
      setCurrentUser(user);

      if (user) {
        const creatorDeals = await getDealsForCreator(user.handle);
        if (active) {
          setDeals(creatorDeals);
        }
      } else {
        setDeals([]);
      }
    }

    loadNavbarData();
    return () => {
      active = false;
    };
  }, [unreadDealsCount]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const computedUnread =
    typeof unreadDealsCount === "number"
      ? unreadDealsCount
      : deals.filter((d) => !d.isRead).length;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#050508]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B12] transition group-hover:border-[#B8D4F0]/60">
            <span className="text-xs font-bold tracking-widest text-[#F4F6FA]">AA</span>
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-[#F4F6FA] sm:text-base">
              Creator Media Kit
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
              AA Studio
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/#pricing"
            className="hidden px-2 text-xs font-medium text-zinc-400 transition hover:text-[#F4F6FA] sm:inline-block"
          >
            Plans
          </Link>

          <Link
            href="/deals"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0B12] px-3 py-2 text-xs font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0]/45 hover:bg-white/[0.05]"
          >
            <Inbox className="h-3.5 w-3.5 text-[#B8D4F0]" />
            <span className="hidden sm:inline">Deals</span>
            {computedUnread > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8C2346] px-1 text-[10px] font-bold text-[#F4F6FA]">
                {computedUnread}
              </span>
            )}
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0B0B12] text-zinc-300 transition hover:border-[#B8D4F0]/45 hover:text-[#F4F6FA]"
            >
              <Bell className="h-4 w-4" />
              {computedUnread > 0 && (
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#8C2346]" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/12 bg-[#0B0B12] p-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <span className="text-xs font-semibold text-[#F4F6FA]">Notifications</span>
                  <span className="text-[11px] text-[#B8D4F0]">
                    {computedUnread > 0 ? `${computedUnread} unread` : "All caught up"}
                  </span>
                </div>

                {!currentUser ? (
                  <p className="py-5 text-center text-xs text-zinc-400">
                    Sign in as a creator to view deal notifications.
                  </p>
                ) : deals.length === 0 ? (
                  <p className="py-5 text-center text-xs text-zinc-400">
                    No deal notifications for @{currentUser.handle} yet.
                  </p>
                ) : (
                  <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto">
                    {deals.slice(0, 4).map((deal) => (
                      <Link
                        key={deal.id}
                        href="/deals"
                        onClick={() => setNotifOpen(false)}
                        className={`block rounded-xl border p-3 transition hover:border-[#B8D4F0]/50 ${
                          !deal.isRead
                            ? "border-[#A88BEB]/45 bg-[#321659]/35"
                            : "border-white/[0.06] bg-[#07070C]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#A88BEB]">
                            <Tag className="h-2.5 w-2.5" />
                            {deal.tag}
                          </span>
                          <span className="text-[10px] text-zinc-500">{deal.createdAt}</span>
                        </div>
                        <p className="mt-1 truncate text-xs font-semibold text-[#F4F6FA]">
                          {deal.senderName}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                          {deal.budgetOrOffer}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}

                <Link
                  href="/deals"
                  onClick={() => setNotifOpen(false)}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0]/45"
                >
                  <span>Open Deals Inbox</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {currentUser ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6FA] px-3.5 py-2 text-xs font-semibold text-[#050508] transition hover:bg-[#B8D4F0] sm:text-sm"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Studio</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F6FA] px-3.5 py-2 text-xs font-semibold text-[#050508] transition hover:bg-[#B8D4F0] sm:text-sm"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Creator Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}