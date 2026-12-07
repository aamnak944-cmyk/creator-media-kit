export interface SocialPlatform {
  name: string;
  handle: string;
  followers: string;
  url: string;
}

export interface DemographicBar {
  label: string;
  percentage: number;
}

export interface BrandCampaign {
  brandName: string;
  campaignGoal: string;
  deliverableType: string;
  metricHighlight: string;
  summary: string;
}

export interface TopVideo {
  title: string;
  views: string;
  publishedAt: string;
  thumbnailUrl?: string;
  videoUrl: string;
}

export interface DeliverableRate {
  id: string;
  title: string;
  description: string;
  basePriceInr: number;
  unitLabel: string;
  defaultQty?: number;
}

export interface CreatorConfig {
  theme: {
    accentColor: string;
  };
  profile: {
    name: string;
    handle: string;
    primaryNiche: string;
    nicheTags: string[];
    location: string;
    avatarUrl?: string;
    initials: string;
    valueProposition: string;
    mediaKitUpdated: string;
  };
  youtubeChannelId: string;
  fallbackStats: {
    subscribers: string;
    totalViews: string;
    avgViewsPerVideo: string;
    engagementRate: string;
  };
  demographics: {
    ageBreakdown: DemographicBar[];
    topGeographies: DemographicBar[];
    genderSplit: DemographicBar[];
    primaryDevice: string;
    secondaryPlatforms: SocialPlatform[];
  };
  featuredCampaigns: BrandCampaign[];
  topVideos: TopVideo[];
  pricing: {
    usdExchangeRate: number;
    whitelistingMultiplier: number;
    deliverables: DeliverableRate[];
  };
  contact: {
    bookingEmail: string;
    whatsappNumber: string;
    enableWhatsapp: boolean;
    enableEmail: boolean;
    responseSla: string;
  };
}

export const creatorConfig: CreatorConfig = {
  theme: {
    accentColor: "#8b5cf6", // Electric violet matching Doro44's gaming & Twitch branding
  },
  profile: {
    name: "Doro44",
    handle: "@doro44c",
    primaryNiche: "Genshin Impact & Gaming Entertainment",
    nicheTags: ["Genshin Impact", "Official Genshin Partner", "RPG & Gacha", "Twitch Live"],
    location: "United States • Global Gaming Audience",
    avatarUrl: "",
    initials: "D4",
    valueProposition:
      "Official Genshin Impact Partner creating high-retention challenge runs, account overhauls, and viral gaming builds across YouTube and Twitch. Trusted by leading hardware, browser, and game publishers to drive high-intent installs and signups.",
    mediaKitUpdated: "December 2026",
  },
  // Replace with Doro44's exact UC... Channel ID from YouTube About -> Share Channel -> Copy Channel ID
  youtubeChannelId: "UC_x5XG1OV2P6uZZ5FSM9Ttw",
  fallbackStats: {
    subscribers: "410K+",
    totalViews: "68.5M+",
    avgViewsPerVideo: "340K",
    engagementRate: "5.9%",
  },
  demographics: {
    ageBreakdown: [
      { label: "18–24", percentage: 48 },
      { label: "25–34", percentage: 37 },
      { label: "35–44", percentage: 10 },
      { label: "13–17", percentage: 5 },
    ],
    topGeographies: [
      { label: "United States & Canada", percentage: 46 },
      { label: "United Kingdom & Europe", percentage: 24 },
      { label: "Southeast Asia & India", percentage: 18 },
      { label: "Australia & Global", percentage: 12 },
    ],
    genderSplit: [
      { label: "Male", percentage: 64 },
      { label: "Female", percentage: 33 },
      { label: "Other / Unspecified", percentage: 3 },
    ],
    primaryDevice: "54% Mobile • 38% Desktop / PC • 8% Console & TV",
    secondaryPlatforms: [
      {
        name: "Twitch",
        handle: "twitch.tv/doro44",
        followers: "Live Streams",
        url: "https://twitch.tv/doro44",
      },
      {
        name: "X (Twitter)",
        handle: "@doro44twitch",
        followers: "Community",
        url: "https://twitter.com/doro44twitch",
      },
      {
        name: "Discord",
        handle: "Doro44 Server",
        followers: "Active Hub",
        url: "https://discord.gg/6VHhcWz8wn",
      },
      {
        name: "Creator App",
        handle: "GenshinTrack.com",
        followers: "Free Tracker",
        url: "https://genshintrack.com/",
      },
    ],
  },
  featuredCampaigns: [
    {
      brandName: "Opera GX",
      campaignGoal: "Custom Browser Downloads",
      deliverableType: "60s Native Integration + Custom Landing Link",
      metricHighlight: "842K+ Views • 26.1K Likes",
      summary:
        "Integrated Opera GX seamlessly into 'I Built a Website to Fix Your Genshin Account' with a custom character-themed browser link.",
    },
    {
      brandName: "ASUS ROG & Intel Gaming",
      campaignGoal: "Flagship Gaming Laptop Awareness",
      deliverableType: "Sponsored Marathon Stream Highlight + Link",
      metricHighlight: "472K+ Views • High-Retention VOD",
      summary:
        "Showcased the ROG Zephyrus Duo powered by Intel Core Ultra during a full-region 100% completion challenge stream.",
    },
    {
      brandName: "Card of Legend: Awaken Angels",
      campaignGoal: "Steam Next Fest Wishlists",
      deliverableType: "Mid-Roll Integration + Pinned Steam CTA",
      metricHighlight: "1.72M+ Views • 51.4K Likes",
      summary:
        "Featured during Doro44's viral 'I STARTED OVER In Genshin Impact' episode, driving massive top-of-funnel Steam page traffic.",
    },
  ],
  topVideos: [
    {
      title: "I STARTED OVER In Genshin Impact...Here's What Happened",
      views: "1.72M views",
      publishedAt: "Featured Viral Hit",
      thumbnailUrl: "https://i.ytimg.com/vi/oPZbXLbvbtY/hqdefault.jpg",
      videoUrl: "https://www.youtube.com/watch?v=oPZbXLbvbtY",
    },
    {
      title: "I Built a Website to Fix Your Genshin Account",
      views: "842K views",
      publishedAt: "Top Tech & Gaming Crossover",
      thumbnailUrl: "https://i.ytimg.com/vi/9BO-4fdWfnE/hqdefault.jpg",
      videoUrl: "https://www.youtube.com/watch?v=9BO-4fdWfnE",
    },
    {
      title: "I Tried To 100% Snezhnaya In ONE Stream",
      views: "472K views",
      publishedAt: "Marathon Challenge",
      thumbnailUrl: "https://i.ytimg.com/vi/10S-Lbh3Rro/hqdefault.jpg",
      videoUrl: "https://www.youtube.com/watch?v=10S-Lbh3Rro",
    },
  ],
  pricing: {
    usdExchangeRate: 85,
    whitelistingMultiplier: 0.25,
    deliverables: [
      {
        id: "dedicated-video",
        title: "Dedicated YouTube Video",
        description: "Full-length standalone gameplay, challenge, or product showcase video.",
        basePriceInr: 680000, // ~$8,000 USD
        unitLabel: "video",
        defaultQty: 0,
      },
      {
        id: "midroll-integration",
        title: "60-Second Native Integration",
        description: "High-energy mid-roll integration inside a main-channel Genshin or gaming upload.",
        basePriceInr: 382500, // ~$4,500 USD
        unitLabel: "integration",
        defaultQty: 1,
      },
      {
        id: "short-reel",
        title: "YouTube Short / Vertical Clip",
        description: "Fast-paced 45–60s vertical highlight optimized for Shorts and social feeds.",
        basePriceInr: 127500, // ~$1,500 USD
        unitLabel: "short",
        defaultQty: 0,
      },
      {
        id: "pinned-link",
        title: "Pinned Comment + Top Description Link",
        description: "Tracked UTM link placed above the fold plus a highlighted pinned comment.",
        basePriceInr: 42500, // ~$500 USD
        unitLabel: "placement",
        defaultQty: 1,
      },
    ],
  },
  contact: {
    bookingEmail: "business@doro44.example.com",
    whatsappNumber: "",
    enableWhatsapp: false, // Automatically hides WhatsApp button for US/global creators
    enableEmail: true,
    responseSla: "Replies within 24 business hours",
  },
};