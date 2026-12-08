export type BusinessCategory =
  | 'Restaurant'
  | 'Café'
  | 'Clothing Store'
  | 'Grocery Store'
  | 'Beauty & Salon'
  | 'Electronics'
  | 'Home Business'
  | 'Other';

export const BUSINESS_CATEGORIES: BusinessCategory[] = [
  'Restaurant',
  'Café',
  'Clothing Store',
  'Grocery Store',
  'Beauty & Salon',
  'Electronics',
  'Home Business',
  'Other',
];

export type SocialPlatform = 'Instagram' | 'Facebook' | 'WhatsApp' | 'LinkedIn';

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'Instagram',
  'Facebook',
  'WhatsApp',
  'LinkedIn',
];

export type CampaignPlatform = SocialPlatform | 'Multi-Channel';

export const CAMPAIGN_PLATFORMS: CampaignPlatform[] = [
  'Instagram',
  'Facebook',
  'WhatsApp',
  'LinkedIn',
  'Multi-Channel',
];

export type ContentTone = 'Professional' | 'Friendly' | 'Creative' | 'Persuasive' | 'Funny';

export const CONTENT_TONES: ContentTone[] = [
  'Professional',
  'Friendly',
  'Creative',
  'Persuasive',
  'Funny',
];

export type ContentType =
  | 'Social media caption'
  | 'Promotional post'
  | 'Product description'
  | 'Advertisement copy'
  | 'WhatsApp promotional message';

export const CONTENT_TYPES: ContentType[] = [
  'Social media caption',
  'Promotional post',
  'Product description',
  'Advertisement copy',
  'WhatsApp promotional message',
];

export const MARKETING_GOALS: string[] = [
  'Increase local foot traffic',
  'Grow Instagram & social following',
  'Promote seasonal & weekend specials',
  'Drive repeat orders via WhatsApp',
  'Launch new products or services',
  'Build local brand awareness',
];

export type CampaignStatus = 'Draft' | 'Active' | 'Completed';

export type AppPage =
  | 'overview'
  | 'products'
  | 'studio'
  | 'campaigns'
  | 'insights'
  | 'offers'
  | 'analytics'
  | 'assistant'
  | 'settings';

export interface Product {
  id: string;
  ownerId: string;
  businessId: string;
  name: string;
  price: string;
  category: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessProfile {
  ownerId: string;
  businessName: string;
  category: BusinessCategory;
  location: string;
  description: string;
  productsServices: string;
  targetAudience: string;
  marketingGoals: string[];
  preferredPlatforms: SocialPlatform[];
  onboardingCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignAiPlan {
  strategy: string;
  targetAudience: string;
  contentIdeas: Array<{
    title: string;
    format: string;
    description: string;
  }>;
  postingSchedule: Array<{
    timing: string;
    channel: string;
    action: string;
  }>;
  budgetAllocation: Array<{
    category: string;
    percentage: number;
    rationale: string;
  }>;
  expectedObjectives: string[];
}

export interface Campaign {
  id: string;
  ownerId: string;
  businessId: string;
  name: string;
  product: string;
  objective: string;
  targetAudience: string;
  platform: CampaignPlatform;
  budget: number;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  aiPlan?: CampaignAiPlan;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GeneratedContentVariant {
  angle: string;
  caption: string;
  hashtags: string[];
  callToAction: string;
  bestTimeToPost: string;
}

export interface ContentItem {
  id: string;
  ownerId: string;
  businessId: string;
  productName: string;
  platform: SocialPlatform;
  tone: ContentTone;
  contentType: string;
  angle: string;
  caption: string;
  hashtags: string[];
  callToAction: string;
  bestTimeToPost: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GeneratedOffer {
  offerType: string;
  title: string;
  description: string;
  targetAudience: string;
  suggestedDiscount: string;
  marketingMessage: string;
}

export interface SavedOffer extends GeneratedOffer {
  id: string;
  ownerId: string;
  businessId: string;
  product: string;
  productPrice: string;
  createdAt?: unknown;
}

export interface AssistantMessage {
  id: string;
  ownerId: string;
  businessId: string;
  role: 'user' | 'model';
  text: string;
  createdAt?: unknown;
}

export interface CustomerSegment {
  id: string;
  name: string;
  sharePercent: number;
  avgOrderLabel: string;
  peakWindow: string;
  characteristics: string[];
  interests: string[];
  shoppingPreferences: string[];
  marketingApproach: string;
  recommendedPlatforms: SocialPlatform[];
  sampleHook: string;
}

export interface AnalyticsInsightsResponse {
  summary: string;
  recommendations: Array<{
    title: string;
    metricBasis: string;
    action: string;
    priority: string;
  }>;
}
