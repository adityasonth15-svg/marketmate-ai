import { auth } from './firebase';
import type {
  AnalyticsInsightsResponse,
  BusinessProfile,
  Campaign,
  CampaignAiPlan,
  GeneratedContentVariant,
  GeneratedOffer,
} from '../types';

async function postAiEndpoint<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in with Google to use MarketMate AI.');
  }

  const idToken = await currentUser.getIdToken();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 45_000);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('MarketMate AI took too long to respond. Please try again.');
    }
    throw new Error('Could not reach the MarketMate AI server. Please check your connection and try again.');
  } finally {
    window.clearTimeout(timeoutId);
  }

  const contentType = response.headers.get('content-type') || '';
  const rawText = await response.text().catch(() => '');
  let data: ({ error?: string } & Partial<T>) | null = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText) as { error?: string } & Partial<T>;
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.error ||
        (response.status === 503 || response.status === 504
          ? 'Gemini AI is temporarily busy. Please try again in a few seconds.'
          : 'Unable to reach MarketMate AI right now. Please try again shortly.')
    );
  }

  if (!data || !contentType.includes('application/json')) {
    throw new Error('MarketMate AI returned an unexpected response. Please try again.');
  }

  return data as T;
}

export async function generateMarketingContent(params: {
  businessProfile: BusinessProfile;
  productName: string;
  productDescription: string;
  targetAudience: string;
  platform: string;
  tone: string;
  contentType: string;
}): Promise<{ variants: GeneratedContentVariant[] }> {
  const data = await postAiEndpoint<{ variants?: GeneratedContentVariant[] }>(
    '/api/ai/content',
    params
  );
  const rawVariants = Array.isArray(data?.variants) ? data.variants : [];
  const variants: GeneratedContentVariant[] = rawVariants
    .filter((v): v is GeneratedContentVariant => Boolean(v && typeof v === 'object'))
    .map((v, idx) => ({
      angle: typeof v.angle === 'string' && v.angle.trim() ? v.angle.trim() : `Option ${idx + 1}`,
      caption: typeof v.caption === 'string' ? v.caption : '',
      hashtags: Array.isArray(v.hashtags)
        ? v.hashtags.filter((h): h is string => typeof h === 'string' && Boolean(h.trim()))
        : [],
      callToAction: typeof v.callToAction === 'string' ? v.callToAction : '',
      bestTimeToPost: typeof v.bestTimeToPost === 'string' ? v.bestTimeToPost : 'Mid-morning',
    }))
    .filter((v) => v.caption.trim().length > 0);

  if (variants.length === 0) {
    throw new Error('No content variants were returned. Please try generating again.');
  }
  return { variants };
}

export async function generateCampaignPlan(params: {
  businessProfile: BusinessProfile;
  campaignName: string;
  product: string;
  objective: string;
  targetAudience: string;
  platform: string;
  budget: number;
  startDate: string;
  endDate: string;
}): Promise<{ plan: CampaignAiPlan }> {
  const data = await postAiEndpoint<{ plan?: Partial<CampaignAiPlan> }>(
    '/api/ai/campaign',
    params
  );
  const p = data?.plan;
  if (!p || typeof p !== 'object') {
    throw new Error('Could not generate a complete campaign plan. Please try again.');
  }
  return {
    plan: {
      strategy: typeof p.strategy === 'string' ? p.strategy : '',
      targetAudience: typeof p.targetAudience === 'string' ? p.targetAudience : '',
      contentIdeas: Array.isArray(p.contentIdeas) ? p.contentIdeas : [],
      postingSchedule: Array.isArray(p.postingSchedule) ? p.postingSchedule : [],
      budgetAllocation: Array.isArray(p.budgetAllocation) ? p.budgetAllocation : [],
      expectedObjectives: Array.isArray(p.expectedObjectives) ? p.expectedObjectives : [],
    },
  };
}

export async function generatePromotionalOffers(params: {
  businessProfile: BusinessProfile;
  product: string;
  productPrice: string;
  businessCategory: string;
  marketingObjective: string;
  targetAudience: string;
}): Promise<{ offers: GeneratedOffer[] }> {
  const data = await postAiEndpoint<{ offers?: GeneratedOffer[] }>('/api/ai/offers', params);
  const rawOffers = Array.isArray(data?.offers) ? data.offers : [];
  const offers: GeneratedOffer[] = rawOffers
    .filter((o): o is GeneratedOffer => Boolean(o && typeof o === 'object'))
    .map((o) => ({
      offerType: typeof o.offerType === 'string' && o.offerType.trim() ? o.offerType : 'Special Offer',
      title: typeof o.title === 'string' && o.title.trim() ? o.title : 'Promotional Offer',
      description: typeof o.description === 'string' ? o.description : '',
      targetAudience: typeof o.targetAudience === 'string' ? o.targetAudience : 'Local customers',
      suggestedDiscount: typeof o.suggestedDiscount === 'string' ? o.suggestedDiscount : 'Special deal',
      marketingMessage: typeof o.marketingMessage === 'string' ? o.marketingMessage : '',
    }))
    .filter((o) => o.title.trim().length > 0 || o.marketingMessage.trim().length > 0);

  if (offers.length === 0) {
    throw new Error('No promotional offers were returned. Please try generating again.');
  }
  return { offers };
}

export async function generateAnalyticsInsights(params: {
  businessProfile: BusinessProfile;
  dateRange: string;
  metrics: Record<string, unknown>;
  campaigns: Array<{ name: string; platform: string; status: string; budget: number }>;
}): Promise<AnalyticsInsightsResponse> {
  const data = await postAiEndpoint<Partial<AnalyticsInsightsResponse>>(
    '/api/ai/analytics-insights',
    params
  );
  return {
    summary: typeof data?.summary === 'string' ? data.summary : 'Performance summary ready.',
    recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
  };
}

export async function sendAssistantMessage(params: {
  businessProfile: BusinessProfile;
  campaigns: Campaign[];
  history: Array<{ role: 'user' | 'model'; text: string }>;
  message: string;
}): Promise<{ reply: string }> {
  const data = await postAiEndpoint<{ reply?: string }>('/api/ai/assistant', {
    businessProfile: params.businessProfile,
    campaigns: params.campaigns.map((c) => ({
      name: c.name,
      status: c.status,
      platform: c.platform,
      budget: c.budget,
    })),
    history: params.history,
    message: params.message,
  });
  if (!data?.reply || typeof data.reply !== 'string') {
    throw new Error('MarketMate AI returned an empty reply. Please try again.');
  }
  return { reply: data.reply };
}

/**
 * Resizes and compresses a user-selected image file on an offscreen canvas
 * (max 900px side, JPEG quality 0.84) so phone photos upload quickly and look crisp.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image is larger than 15 MB. Please choose a smaller photo.');
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const MAX_DIM = 900;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Your browser could not process this image.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not process this image file.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image. Try JPG, PNG, or WebP.'));
    };
    img.src = objectUrl;
  });
}

export async function uploadProductImage(file: File): Promise<string> {
  const dataUrl = await compressImageToDataUrl(file);
  const res = await postAiEndpoint<{ imageUrl: string }>('/api/uploads/product-image', {
    dataUrl,
  });
  return res.imageUrl;
}

export async function deleteUploadedProductImage(imageUrl: string): Promise<void> {
  if (!imageUrl.startsWith('/api/uploads/')) return;
  const currentUser = auth.currentUser;
  if (!currentUser) return;
  const idToken = await currentUser.getIdToken();
  await fetch(imageUrl, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  }).catch(() => undefined);
}
