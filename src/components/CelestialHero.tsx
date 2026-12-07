"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import {
  cleanHandle,
  findCreatorByHandle,
  getCreators,
  type CreatorProfile,
} from "@/lib/platformStore";

export default function CelestialHero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [notFoundMsg, setNotFoundMsg] = useState("");
  const [registeredCreators, setRegisteredCreators] = useState<CreatorProfile[]>([]);

  useEffect(() => {
    let active = true;
    getCreators().then((list) => {
      if (active) {
        setRegisteredCreators(list.filter((c) => c.plan === "pro"));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotFoundMsg("");

    const formatted = cleanHandle(query);
    if (!formatted) return;

    setSearching(true);
    try {
      const creator = await findCreatorByHandle(formatted);
      if (!creator) {
        setNotFoundMsg(
          `No creator registered under "@${formatted}" yet. Scroll down to link this channel.`
        );
        return;
      }

      router.push(`/${creator.handle}`);
    } finally {
      setSearching(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 pt-14 pb-14 text-center sm:px-6 sm:pt-20 sm:pb-20">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#B8D4F0]/30 bg-[#050508]/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B8D4F0] backdrop-blur-md">
        <span>Audience Analytics & Sponsorship Hub</span>
      </div>

      <h1 className="text-border mt-6 text-4xl font-bold tracking-tight text-[#F4F6FA] sm:text-6xl sm:leading-[1.12]">
        A dedicated sponsorship hub for{" "}
        <span className="text-[#B8D4F0]">YouTube creators</span>
      </h1>

      <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-white/12 bg-[#050508]/80 px-5 py-4 backdrop-blur-md">
        <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
          Verify your audience demographics from YouTube Studio for free, or publish a live
          creator page where brands and collaborators can check your status and send inquiries
          directly.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mx-auto mt-8 max-w-xl">
        <div className="flex flex-col gap-2 rounded-2xl border border-[#B8D4F0]/25 bg-[#0B0B12]/90 p-2 backdrop-blur-md sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-[#07070C] px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#B8D4F0]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search registered creator @handle..."
              className="w-full bg-transparent text-sm text-[#F4F6FA] placeholder-zinc-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F4F6FA] bg-[#F4F6FA] px-5 py-3 text-sm font-semibold text-[#050508] transition hover:border-[#B8D4F0] hover:bg-[#B8D4F0] disabled:opacity-60"
          >
            {searching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Open Hub</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {notFoundMsg && (
          <p className="mt-3 rounded-xl border border-[#A88BEB]/40 bg-[#050508]/90 px-4 py-2.5 text-xs text-[#B8D4F0]">
            {notFoundMsg}
          </p>
        )}

        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-[#050508]/80 px-4 py-1.5 text-xs text-zinc-300 backdrop-blur-md">
          {registeredCreators.length > 0 ? (
            <>
              <span>Active hubs:</span>
              {registeredCreators.map((creator) => (
                <button
                  key={creator.handle}
                  type="button"
                  onClick={() => router.push(`/${creator.handle}`)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B8D4F0]/30 bg-[#0B0B12] px-3 py-0.5 font-medium text-[#F4F6FA] transition hover:border-[#B8D4F0] hover:text-[#B8D4F0]"
                >
                  <CheckCircle2 className="h-3 w-3 text-[#B8D4F0]" />
                  <span>@{creator.handle}</span>
                </button>
              ))}
            </>
          ) : (
            <a
              href="#register"
              className="font-medium text-[#F4F6FA] transition hover:text-[#B8D4F0]"
            >
              Link your YouTube channel below to publish the first hub
            </a>
          )}
        </div>
      </form>
    </section>
  );
}