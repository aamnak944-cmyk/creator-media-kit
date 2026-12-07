import { NextResponse } from "next/server";
import { creatorConfig } from "@/config/creator.config";

// Converts raw numbers like 184200 into "184.2K"
function formatCompactNumber(value: string | number): string {
  const num = typeof value === "string" ? parseInt(value, 10) : value;
  if (Number.isNaN(num)) return String(value);
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return num.toString();
}

export async function GET() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const channelId = creatorConfig.youtubeChannelId;

  // If no API key is set yet, safely return the static numbers from creator.config.ts
  if (!apiKey || !channelId) {
    return NextResponse.json({
      source: "fallback",
      stats: creatorConfig.fallbackStats,
    });
  }

  try {
    const endpoint = `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(
      channelId
    )}&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      next: { revalidate: 3600 }, // Cache result for 1 hour (3600 seconds)
    });

    if (!res.ok) {
      throw new Error(`YouTube API responded with ${res.status}`);
    }

    const data = await res.json();
    const statistics = data?.items?.[0]?.statistics;

    if (!statistics) {
      throw new Error("Channel statistics missing from YouTube payload");
    }

    const subscribers = statistics.hiddenSubscriberCount
      ? creatorConfig.fallbackStats.subscribers
      : formatCompactNumber(statistics.subscriberCount);

    const totalViews = statistics.viewCount
      ? formatCompactNumber(statistics.viewCount)
      : creatorConfig.fallbackStats.totalViews;

    return NextResponse.json({
      source: "live",
      stats: {
        subscribers,
        totalViews,
        avgViewsPerVideo: creatorConfig.fallbackStats.avgViewsPerVideo,
        engagementRate: creatorConfig.fallbackStats.engagementRate,
      },
    });
  } catch (error) {
    console.warn("[youtube-stats] Falling back to static config stats:", error);
    return NextResponse.json({
      source: "fallback",
      stats: creatorConfig.fallbackStats,
    });
  }
}