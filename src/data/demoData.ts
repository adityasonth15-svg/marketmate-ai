import type { BusinessCategory, CustomerSegment } from '../types';

export type DateRangeKey = '7d' | '30d' | '90d';

export interface AnalyticsSnapshot {
  label: string;
  kpis: {
    impressions: number;
    impressionsDelta: string;
    engagement: number;
    engagementRate: number;
    engagementDelta: string;
    clicks: number;
    clicksDelta: string;
    conversions: number;
    conversionsDelta: string;
  };
  weeklyPerformance: Array<{
    period: string;
    impressions: number;
    clicks: number;
    conversions: number;
  }>;
  engagementTrend: Array<{
    period: string;
    instagram: number;
    facebook: number;
    whatsapp: number;
    linkedin: number;
  }>;
  platformComparison: Array<{
    platform: string;
    reach: number;
    engagementRate: number;
    clicks: number;
    conversions: number;
  }>;
  campaignComparison: Array<{
    name: string;
    reach: number;
    clicks: number;
    conversions: number;
    roiLabel: string;
  }>;
}

export const DEMO_ANALYTICS_BY_RANGE: Record<DateRangeKey, AnalyticsSnapshot> = {
  '7d': {
    label: 'Last 7 days',
    kpis: {
      impressions: 12480,
      impressionsDelta: '+11.4%',
      engagement: 892,
      engagementRate: 7.1,
      engagementDelta: '+0.8%',
      clicks: 418,
      clicksDelta: '+9.2%',
      conversions: 47,
      conversionsDelta: '+6.8%',
    },
    weeklyPerformance: [
      { period: 'Mon', impressions: 1540, clicks: 49, conversions: 5 },
      { period: 'Tue', impressions: 1680, clicks: 54, conversions: 6 },
      { period: 'Wed', impressions: 1890, clicks: 66, conversions: 8 },
      { period: 'Thu', impressions: 1760, clicks: 60, conversions: 7 },
      { period: 'Fri', impressions: 2140, clicks: 78, conversions: 9 },
      { period: 'Sat', impressions: 2020, clicks: 68, conversions: 7 },
      { period: 'Sun', impressions: 1450, clicks: 43, conversions: 5 },
    ],
    engagementTrend: [
      { period: 'Mon', instagram: 6.9, facebook: 3.8, whatsapp: 9.2, linkedin: 3.1 },
      { period: 'Tue', instagram: 7.3, facebook: 4.1, whatsapp: 9.8, linkedin: 3.4 },
      { period: 'Wed', instagram: 7.8, facebook: 4.0, whatsapp: 10.4, linkedin: 3.6 },
      { period: 'Thu', instagram: 7.4, facebook: 4.2, whatsapp: 9.9, linkedin: 3.2 },
      { period: 'Fri', instagram: 8.6, facebook: 4.5, whatsapp: 11.2, linkedin: 3.5 },
      { period: 'Sat', instagram: 8.2, facebook: 4.3, whatsapp: 10.6, linkedin: 2.9 },
      { period: 'Sun', instagram: 7.1, facebook: 3.9, whatsapp: 9.4, linkedin: 2.7 },
    ],
    platformComparison: [
      { platform: 'Instagram', reach: 5420, engagementRate: 7.6, clicks: 196, conversions: 21 },
      { platform: 'WhatsApp', reach: 2680, engagementRate: 10.1, clicks: 118, conversions: 16 },
      { platform: 'Facebook', reach: 3120, engagementRate: 4.1, clicks: 76, conversions: 7 },
      { platform: 'LinkedIn', reach: 1260, engagementRate: 3.2, clicks: 28, conversions: 3 },
    ],
    campaignComparison: [
      { name: 'Weekend Local Special', reach: 4820, clicks: 174, conversions: 21, roiLabel: '3.4x est.' },
      { name: 'WhatsApp VIP Alert', reach: 2680, clicks: 118, conversions: 15, roiLabel: '4.1x est.' },
      { name: 'Midweek Spotlight', reach: 3140, clicks: 84, conversions: 8, roiLabel: '2.3x est.' },
      { name: 'New Arrivals Intro', reach: 1840, clicks: 42, conversions: 3, roiLabel: '1.8x est.' },
    ],
  },
  '30d': {
    label: 'Last 30 days',
    kpis: {
      impressions: 48620,
      impressionsDelta: '+18.6%',
      engagement: 3452,
      engagementRate: 7.1,
      engagementDelta: '+1.2%',
      clicks: 1640,
      clicksDelta: '+14.3%',
      conversions: 184,
      conversionsDelta: '+12.9%',
    },
    weeklyPerformance: [
      { period: 'Week 1', impressions: 10240, clicks: 332, conversions: 36 },
      { period: 'Week 2', impressions: 11890, clicks: 398, conversions: 44 },
      { period: 'Week 3', impressions: 12750, clicks: 438, conversions: 49 },
      { period: 'Week 4', impressions: 13740, clicks: 472, conversions: 55 },
    ],
    engagementTrend: [
      { period: 'Week 1', instagram: 6.8, facebook: 3.7, whatsapp: 9.1, linkedin: 3.0 },
      { period: 'Week 2', instagram: 7.2, facebook: 3.9, whatsapp: 9.6, linkedin: 3.3 },
      { period: 'Week 3', instagram: 7.7, facebook: 4.1, whatsapp: 10.3, linkedin: 3.5 },
      { period: 'Week 4', instagram: 8.1, facebook: 4.3, whatsapp: 10.8, linkedin: 3.6 },
    ],
    platformComparison: [
      { platform: 'Instagram', reach: 21450, engagementRate: 7.5, clicks: 760, conversions: 82 },
      { platform: 'WhatsApp', reach: 10120, engagementRate: 10.0, clicks: 465, conversions: 63 },
      { platform: 'Facebook', reach: 12340, engagementRate: 4.0, clicks: 302, conversions: 28 },
      { platform: 'LinkedIn', reach: 4710, engagementRate: 3.3, clicks: 113, conversions: 11 },
    ],
    campaignComparison: [
      { name: 'Weekend Local Special', reach: 17900, clicks: 642, conversions: 74, roiLabel: '3.6x est.' },
      { name: 'WhatsApp VIP Alert', reach: 10120, clicks: 465, conversions: 61, roiLabel: '4.4x est.' },
      { name: 'Midweek Spotlight', reach: 12450, clicks: 338, conversions: 31, roiLabel: '2.5x est.' },
      { name: 'New Arrivals Intro', reach: 8150, clicks: 195, conversions: 18, roiLabel: '2.1x est.' },
    ],
  },
  '90d': {
    label: 'Last 90 days',
    kpis: {
      impressions: 138400,
      impressionsDelta: '+26.2%',
      engagement: 9549,
      engagementRate: 6.9,
      engagementDelta: '+1.6%',
      clicks: 4620,
      clicksDelta: '+21.5%',
      conversions: 512,
      conversionsDelta: '+19.4%',
    },
    weeklyPerformance: [
      { period: 'Month 1', impressions: 41200, clicks: 1340, conversions: 146 },
      { period: 'Month 2', impressions: 46800, clicks: 1560, conversions: 174 },
      { period: 'Month 3', impressions: 50400, clicks: 1720, conversions: 192 },
    ],
    engagementTrend: [
      { period: 'Month 1', instagram: 6.4, facebook: 3.5, whatsapp: 8.9, linkedin: 2.8 },
      { period: 'Month 2', instagram: 7.1, facebook: 3.9, whatsapp: 9.7, linkedin: 3.2 },
      { period: 'Month 3', instagram: 7.8, facebook: 4.2, whatsapp: 10.5, linkedin: 3.5 },
    ],
    platformComparison: [
      { platform: 'Instagram', reach: 61200, engagementRate: 7.3, clicks: 2140, conversions: 229 },
      { platform: 'WhatsApp', reach: 28900, engagementRate: 9.8, clicks: 1310, conversions: 174 },
      { platform: 'Facebook', reach: 35100, engagementRate: 3.9, clicks: 845, conversions: 79 },
      { platform: 'LinkedIn', reach: 13200, engagementRate: 3.2, clicks: 325, conversions: 30 },
    ],
    campaignComparison: [
      { name: 'Weekend Local Special', reach: 51400, clicks: 1820, conversions: 206, roiLabel: '3.7x est.' },
      { name: 'WhatsApp VIP Alert', reach: 28900, clicks: 1310, conversions: 172, roiLabel: '4.5x est.' },
      { name: 'Midweek Spotlight', reach: 35600, clicks: 940, conversions: 86, roiLabel: '2.6x est.' },
      { name: 'New Arrivals Intro', reach: 22500, clicks: 550, conversions: 48, roiLabel: '2.2x est.' },
    ],
  },
};

export function getDemoCustomerSegments(category?: BusinessCategory): CustomerSegment[] {
  const categoryContext = category || 'Local Business';
  return [
    {
      id: 'students-young-adults',
      name: 'Students & Young Adults',
      sharePercent: 24,
      avgOrderLabel: '$14 – $32',
      peakWindow: 'Thu – Sun · 4:00 PM – 9:00 PM',
      characteristics: [
        'Ages 18–26, active on mobile and social discovery',
        'Responds quickly to visual Reels, Stories, and peer shares',
        'High repeat visit potential when offered simple student perks',
      ],
      interests: [
        'Trend-forward local spots and seasonal drops',
        'Shareable experiences with friends',
        'Quick digital ordering and transparent pricing',
      ],
      shoppingPreferences: [
        'Prefers Instagram browsing before visiting in person',
        'Gravitates toward bundles, combo deals, and limited-time perks',
        'Checks reviews and recent photos before trying somewhere new',
      ],
      marketingApproach: `Lead with short, energetic visual posts showcasing what makes your ${categoryContext.toLowerCase()} photogenic and welcoming. Pair with a clear weekday student discount or bring-a-friend bundle.`,
      recommendedPlatforms: ['Instagram', 'WhatsApp'],
      sampleHook: 'Show your student ID before 5 PM for 15% off our signature picks.',
    },
    {
      id: 'working-professionals',
      name: 'Working Professionals',
      sharePercent: 28,
      avgOrderLabel: '$28 – $75',
      peakWindow: 'Mon – Fri · 8:00 AM – 1:30 PM & 6:00 PM',
      characteristics: [
        'Ages 27–44 with predictable weekday schedules',
        'Values speed, consistency, and clear communication',
        'Willing to become weekly regulars once trust is earned',
      ],
      interests: [
        'Time-saving local services and dependable quality',
        'Pre-order convenience and loyalty perks',
        'Supporting authentic neighborhood businesses',
      ],
      shoppingPreferences: [
        'Reads concise updates on Instagram, LinkedIn, or WhatsApp',
        'Prefers clear hours, fast checkout, and pre-booking options',
        'Responds well to practical midweek reminders',
      ],
      marketingApproach: `Highlight convenience, quality, and time savings for your ${categoryContext.toLowerCase()}. Share quick WhatsApp reminders mid-week and clean behind-the-scenes craft stories.`,
      recommendedPlatforms: ['Instagram', 'LinkedIn', 'WhatsApp'],
      sampleHook: 'Skip the weekday rush — pre-order on WhatsApp and pick up in 2 minutes.',
    },
    {
      id: 'families',
      name: 'Local Families',
      sharePercent: 22,
      avgOrderLabel: '$45 – $120',
      peakWindow: 'Fri – Sun · 10:00 AM – 6:00 PM',
      characteristics: [
        'Household decision-makers planning weekend outings and purchases',
        'Strong word-of-mouth influence in neighborhood groups',
        'Looks for dependable value and welcoming service',
      ],
      interests: [
        'Weekend family bundles and holiday specials',
        'Community events and neighborhood recommendations',
        'Trusted, reliable products safe for everyone',
      ],
      shoppingPreferences: [
        'Discovers local offers via Facebook neighborhood groups and WhatsApp',
        'Favors multi-item family packs over single-item discounts',
        'Plans purchases 2–3 days ahead of weekends or holidays',
      ],
      marketingApproach: `Publish weekend family packages every Thursday morning on Facebook and WhatsApp Broadcasts so parents can plan ahead.`,
      recommendedPlatforms: ['Facebook', 'WhatsApp'],
      sampleHook: 'Weekend Family Pack is back — everything you need for Saturday, bundled to save 20%.',
    },
    {
      id: 'budget-conscious',
      name: 'Budget-Conscious Shoppers',
      sharePercent: 16,
      avgOrderLabel: '$12 – $28',
      peakWindow: 'Tue – Thu · 11:00 AM – 4:00 PM',
      characteristics: [
        'Compares value carefully before purchasing',
        'Highly responsive to clear savings and off-peak promotions',
        'Helps fill quieter weekday hours when reached with targeted offers',
      ],
      interests: [
        'Buy-one-get-one offers and off-peak specials',
        'Transparent pricing with no hidden extras',
        'Practical everyday essentials',
      ],
      shoppingPreferences: [
        'Follows local deal posts on Facebook and WhatsApp alerts',
        'Converts quickly on clear countdown or quantity-limited offers',
        'Appreciates simple loyalty punch-cards or repeat rewards',
      ],
      marketingApproach: `Use off-peak midweek promotions (Tuesday–Wednesday) to turn slow hours into steady cash flow without discounting peak weekend traffic.`,
      recommendedPlatforms: ['WhatsApp', 'Facebook'],
      sampleHook: 'Midweek Value Day: enjoy 2-for-1 on selected favorites every Tuesday.',
    },
    {
      id: 'premium-buyers',
      name: 'Premium & Gift Buyers',
      sharePercent: 10,
      avgOrderLabel: '$80 – $220+',
      peakWindow: 'Thu – Sat · 5:00 PM – 9:00 PM',
      characteristics: [
        'Prioritizes craftsmanship, exclusivity, and presentation over price',
        'Purchases for gifting, celebrations, and special occasions',
        'Highest margin per order and strong referral advocacy',
      ],
      interests: [
        'Small-batch, curated, or customizable offerings',
        'The founder story and origin behind your craft',
        'Thoughtful packaging and VIP early access',
      ],
      shoppingPreferences: [
        'Explores curated Instagram feeds and direct messages for custom requests',
        'Prefers early-access invitations over heavy percentage discounts',
        'Values personal attention and limited-edition releases',
      ],
      marketingApproach: `Skip heavy discounting for this group. Instead, showcase craftsmanship, founder stories, and invite-only previews for seasonal collections or gift sets.`,
      recommendedPlatforms: ['Instagram', 'LinkedIn'],
      sampleHook: 'Small-batch seasonal edition — reserve yours early before Friday’s release.',
    },
  ];
}

export function getSampleStarterCampaigns(businessName: string, productsServices: string) {
  const firstProduct =
    productsServices
      .split(',')[0]
      ?.trim()
      .slice(0, 60) || 'Signature Offering';
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const addDays = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return fmt(d);
  };

  return [
    {
      name: 'Weekend Local Foot-Traffic Boost',
      product: firstProduct,
      objective: `Bring 40+ local shoppers to ${businessName} over the next two weekends`,
      targetAudience: 'Local Families & Working Professionals within 5 miles',
      platform: 'Instagram' as const,
      budget: 180,
      startDate: addDays(-4),
      endDate: addDays(10),
      status: 'Active' as const,
    },
    {
      name: 'WhatsApp VIP Repeat Customer Alert',
      product: `${firstProduct} Bundle`,
      objective: 'Re-engage past customers with an exclusive midweek bundle',
      targetAudience: 'Existing regulars and neighborhood WhatsApp subscribers',
      platform: 'WhatsApp' as const,
      budget: 50,
      startDate: addDays(-1),
      endDate: addDays(14),
      status: 'Active' as const,
    },
    {
      name: 'Next Month Seasonal Showcase',
      product: 'New Seasonal Collection',
      objective: 'Build early waitlist awareness before launch week',
      targetAudience: 'Students, Young Adults & Gift Buyers',
      platform: 'Multi-Channel' as const,
      budget: 250,
      startDate: addDays(12),
      endDate: addDays(35),
      status: 'Draft' as const,
    },
  ];
}
