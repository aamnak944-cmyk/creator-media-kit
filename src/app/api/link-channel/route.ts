import { NextResponse } from "next/server";

function formatCompact(value: string | number | undefined): string {
  if (!value) return "Not synced";
  const num = typeof value === "string" ? parseInt(value, 10) : value;
  if (Number.isNaN(num)) return "Not synced";
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return num.toString();
}

function normalizeYouTubeUrl(raw: string): { url: string; handle: string; isChannelId: boolean } {
  let cleaned = raw.trim();
  if (!/^https?:\/\//i.test(cleaned)) {
    if (cleaned.startsWith("youtube.com") || cleaned.startsWith("www.youtube.com")) {
      cleaned = `https://${cleaned}`;
    } else {
      const h = cleaned.replace(/^@+/, "");
      cleaned = `https://www.youtube.com/@${h}`;
    }
  }

  const parsed = new URL(cleaned);
  const segments = parsed.pathname.split("/").filter(Boolean);

  if (segments[0] === "channel" && segments[1]) {
    return { url: cleaned, handle: segments[1].toLowerCase(), isChannelId: true };
  }

  const rawHandle = (segments[0] || "").replace(/^@+/, "").toLowerCase();
  return {
    url: `https://www.youtube.com/@${rawHandle}`,
    handle: rawHandle,
    isChannelId: false,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { channelUrl?: string };
    if (!body.channelUrl?.trim()) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid YouTube channel link or @handle." },
        { status: 400 }
      );
    }

    const { url, handle, isChannelId } = normalizeYouTubeUrl(body.channelUrl);
    if (!handle) {
      return NextResponse.json(
        { success: false, error: "Could not read a channel handle from that link." },
        { status: 400 }
      );
    }

    const apiKey = process.env.YOUTUBE_API_KEY;

    // 1. Official YouTube Data API v3 lookup (when YOUTUBE_API_KEY is configured)
    if (apiKey) {
      const queryParam = isChannelId
        ? `id=${encodeURIComponent(handle)}`
        : `forHandle=${encodeURIComponent(handle)}`;
      const apiRes = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&${queryParam}&key=${encodeURIComponent(
          apiKey
        )}`
      );

      if (apiRes.ok) {
        const apiData = await apiRes.json();
        const item = apiData?.items?.[0];
        if (item) {
          const customHandle = (item.snippet?.customUrl || handle)
            .replace(/^@+/, "")
            .toLowerCase();
          return NextResponse.json({
            success: true,
            channel: {
              handle: customHandle,
              displayName: item.snippet?.title || handle,
              youtubeChannelUrl: `https://www.youtube.com/@${customHandle}`,
              youtubeChannelId: item.id || "",
              avatarUrl:
                item.snippet?.thumbnails?.high?.url ||
                item.snippet?.thumbnails?.default?.url ||
                "",
              bio: item.snippet?.description || "",
              subscribers: item.statistics?.hiddenSubscriberCount
                ? "Hidden"
                : formatCompact(item.statistics?.subscriberCount),
              totalViews: formatCompact(item.statistics?.viewCount),
              videoCount: formatCompact(item.statistics?.videoCount),
            },
          });
        }
      }
    }

    // 2. Public channel page metadata lookup (works out of the box with no API key)
    const pageRes = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!pageRes.ok) {
      return NextResponse.json(
        {
          success: false,
          error: `Could not find a YouTube channel at "${url}". Check the handle and try again.`,
        },
        { status: 404 }
      );
    }

    const html = await pageRes.text();

    const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/i);
    const imageMatch = html.match(/<meta property="og:image" content="([^"]+)"/i);
    const descMatch = html.match(/<meta property="og:description" content="([^"]*)"/i);
    const idMatch = html.match(/"externalId":"(UC[a-zA-Z0-9_-]+)"/);

    const displayName = titleMatch?.[1]?.replace(/\s*-\s*YouTube$/i, "").trim() || handle;
    const avatarUrl = imageMatch?.[1] || "";
    const bio = descMatch?.[1] || "";
    const youtubeChannelId = idMatch?.[1] || (isChannelId ? handle : "");

    return NextResponse.json({
      success: true,
      channel: {
        handle,
        displayName,
        youtubeChannelUrl: url,
        youtubeChannelId,
        avatarUrl,
        bio,
        subscribers: "Linked Channel",
        totalViews: "Linked Channel",
        videoCount: "Linked Channel",
      },
    });
  } catch (error) {
    console.error("[link-channel] Error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to verify that YouTube link right now." },
      { status: 500 }
    );
  }
}