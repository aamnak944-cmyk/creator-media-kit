import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export type PlanTier = "free" | "pro";
export type DealTag = "Sponsorship" | "Brand Deal" | "Collaboration";

export interface DemographicStat {
  label: string;
  percentage: number;
}

export interface DemographicsData {
  ageBreakdown: DemographicStat[];
  topGeographies: DemographicStat[];
  genderSplit: DemographicStat[];
  primaryDevice: string;
}

export interface CreatorProfile {
  handle: string;
  displayName: string;
  email: string;
  password: string;
  plan: PlanTier;
  youtubeChannelUrl: string;
  youtubeChannelId: string;
  avatarUrl: string;
  bio: string;
  statusText: string;
  subscribers: string;
  totalViews: string;
  videoCount: string;
  demographics: DemographicsData;
  rateMidrollInr: number;
  rateDedicatedInr: number;
  rateShortInr: number;
}

export interface DealInquiry {
  id: string;
  creatorHandle: string;
  senderName: string;
  senderEmail: string;
  tag: DealTag;
  budgetOrOffer: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

const SESSION_KEY = "aa_cmk_session_handle_v1";
const LOCAL_CREATORS_KEY = "aa_cmk_creators_cache_v1";
const LOCAL_DEALS_KEY = "aa_cmk_deals_cache_v1";

const hasValidSupabase =
  isSupabaseConfigured &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder");

export function cleanHandle(input?: string | null): string {
  return (input || "").trim().replace(/^@+/, "").toLowerCase();
}

function readLocalCreators(): CreatorProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_CREATORS_KEY);
    return raw ? (JSON.parse(raw) as CreatorProfile[]) : [];
  } catch {
    return [];
  }
}

function writeLocalCreators(creators: CreatorProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_CREATORS_KEY, JSON.stringify(creators));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalDeals(): DealInquiry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_DEALS_KEY);
    return raw ? (JSON.parse(raw) as DealInquiry[]) : [];
  } catch {
    return [];
  }
}

function writeLocalDeals(deals: DealInquiry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_DEALS_KEY, JSON.stringify(deals));
  } catch {
    // Ignore storage quota errors
  }
}

function rowToCreator(row: Record<string, unknown>): CreatorProfile {
  const rawDemo = (row.demographics as Partial<DemographicsData>) || {};
  return {
    handle: String(row.handle || ""),
    displayName: String(row.display_name || ""),
    email: String(row.email || ""),
    password: String(row.password || ""),
    plan: (row.plan === "pro" ? "pro" : "free") as PlanTier,
    youtubeChannelUrl: String(row.youtube_channel_url || ""),
    youtubeChannelId: String(row.youtube_channel_id || ""),
    avatarUrl: String(row.avatar_url || ""),
    bio: String(row.bio || ""),
    statusText: String(row.status_text || "Open for Sponsorships & Brand Deals"),
    subscribers: String(row.subscribers || "—"),
    totalViews: String(row.total_views || "—"),
    videoCount: String(row.video_count || "—"),
    demographics: {
      ageBreakdown: Array.isArray(rawDemo.ageBreakdown) ? rawDemo.ageBreakdown : [],
      topGeographies: Array.isArray(rawDemo.topGeographies) ? rawDemo.topGeographies : [],
      genderSplit: Array.isArray(rawDemo.genderSplit) ? rawDemo.genderSplit : [],
      primaryDevice: String(rawDemo.primaryDevice || ""),
    },
    rateMidrollInr: Number(row.rate_midroll_inr) || 0,
    rateDedicatedInr: Number(row.rate_dedicated_inr) || 0,
    rateShortInr: Number(row.rate_short_inr) || 0,
  };
}

function creatorToRow(creator: CreatorProfile) {
  return {
    handle: cleanHandle(creator.handle),
    display_name: creator.displayName,
    email: creator.email,
    password: creator.password,
    plan: creator.plan,
    youtube_channel_url: creator.youtubeChannelUrl,
    youtube_channel_id: creator.youtubeChannelId,
    avatar_url: creator.avatarUrl,
    bio: creator.bio,
    status_text: creator.statusText,
    subscribers: creator.subscribers,
    total_views: creator.totalViews,
    video_count: creator.videoCount,
    demographics: creator.demographics,
    rate_midroll_inr: creator.rateMidrollInr,
    rate_dedicated_inr: creator.rateDedicatedInr,
    rate_short_inr: creator.rateShortInr,
  };
}

function rowToDeal(row: Record<string, unknown>): DealInquiry {
  return {
    id: String(row.id || ""),
    creatorHandle: String(row.creator_handle || ""),
    senderName: String(row.sender_name || ""),
    senderEmail: String(row.sender_email || ""),
    tag: (row.tag as DealTag) || "Sponsorship",
    budgetOrOffer: String(row.budget_or_offer || ""),
    message: String(row.message || ""),
    createdAt: String(row.created_at || ""),
    isRead: Boolean(row.is_read),
  };
}

export async function getCreators(): Promise<CreatorProfile[]> {
  if (!hasValidSupabase) {
    return readLocalCreators();
  }

  try {
    const { data, error } = await supabase
      .from("creators")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.warn("Supabase getCreators fallback:", error?.message);
      return readLocalCreators();
    }

    const mapped = data.map(rowToCreator);
    writeLocalCreators(mapped);
    return mapped;
  } catch (err) {
    console.warn("Network fallback in getCreators:", err);
    return readLocalCreators();
  }
}

export async function findCreatorByHandle(handle: string): Promise<CreatorProfile | null> {
  const normalized = cleanHandle(handle);
  if (!normalized) return null;

  if (!hasValidSupabase) {
    return readLocalCreators().find((c) => cleanHandle(c.handle) === normalized) || null;
  }

  try {
    const { data, error } = await supabase
      .from("creators")
      .select("*")
      .eq("handle", normalized)
      .maybeSingle();

    if (error || !data) {
      return readLocalCreators().find((c) => cleanHandle(c.handle) === normalized) || null;
    }

    return rowToCreator(data);
  } catch {
    return readLocalCreators().find((c) => cleanHandle(c.handle) === normalized) || null;
  }
}

export async function saveCreator(creator: CreatorProfile): Promise<void> {
  const normalizedCreator: CreatorProfile = {
    ...creator,
    handle: cleanHandle(creator.handle),
  };

  // Always keep local cache synced
  const local = readLocalCreators().filter((c) => c.handle !== normalizedCreator.handle);
  writeLocalCreators([normalizedCreator, ...local]);

  if (!hasValidSupabase) return;

  const { error } = await supabase
    .from("creators")
    .upsert(creatorToRow(normalizedCreator), { onConflict: "handle" });

  if (error) {
    console.warn("Supabase saveCreator warning:", error.message);
  }
}

export function getCurrentUserHandle(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setCurrentUserHandle(handle: string | null): void {
  if (typeof window === "undefined") return;
  if (!handle) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, cleanHandle(handle));
  }
}

export async function getCurrentUser(): Promise<CreatorProfile | null> {
  const handle = getCurrentUserHandle();
  if (!handle) return null;
  return await findCreatorByHandle(handle);
}

export async function getDealsForCreator(handle: string): Promise<DealInquiry[]> {
  const normalized = cleanHandle(handle);
  if (!normalized) return [];

  if (!hasValidSupabase) {
    return readLocalDeals().filter((d) => cleanHandle(d.creatorHandle) === normalized);
  }

  try {
    const { data, error } = await supabase
      .from("deals")
      .select("*")
      .eq("creator_handle", normalized)
      .order("id", { ascending: false });

    if (error || !data) {
      console.warn("Supabase getDeals fallback:", error?.message);
      return readLocalDeals().filter((d) => cleanHandle(d.creatorHandle) === normalized);
    }

    return data.map(rowToDeal);
  } catch {
    return readLocalDeals().filter((d) => cleanHandle(d.creatorHandle) === normalized);
  }
}

export async function addDealInquiry(deal: DealInquiry): Promise<void> {
  const normalizedDeal: DealInquiry = {
    ...deal,
    creatorHandle: cleanHandle(deal.creatorHandle),
  };

  writeLocalDeals([normalizedDeal, ...readLocalDeals()]);

  if (!hasValidSupabase) return;

  const { error } = await supabase.from("deals").insert({
    id: normalizedDeal.id,
    creator_handle: normalizedDeal.creatorHandle,
    sender_name: normalizedDeal.senderName,
    sender_email: normalizedDeal.senderEmail,
    tag: normalizedDeal.tag,
    budget_or_offer: normalizedDeal.budgetOrOffer,
    message: normalizedDeal.message,
    created_at: normalizedDeal.createdAt,
    is_read: normalizedDeal.isRead,
  });

  if (error) {
    console.warn("Supabase addDealInquiry warning:", error.message);
  }
}

export async function markAllDealsRead(handle: string): Promise<void> {
  const normalized = cleanHandle(handle);
  if (!normalized) return;

  const updatedLocal = readLocalDeals().map((d) =>
    cleanHandle(d.creatorHandle) === normalized ? { ...d, isRead: true } : d
  );
  writeLocalDeals(updatedLocal);

  if (!hasValidSupabase) return;

  const { error } = await supabase
    .from("deals")
    .update({ is_read: true })
    .eq("creator_handle", normalized)
    .eq("is_read", false);

  if (error) {
    console.warn("Supabase markAllDealsRead warning:", error.message);
  }
}