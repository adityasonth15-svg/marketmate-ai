import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const PRIMARY_TIMEOUT_MS = 12_000;
const FALLBACK_TIMEOUT_MS = 25_000;
const PRIMARY_COOLDOWN_MS = 2 * 60_000;

let primaryCooldownUntil = 0;

interface FirebaseConfigFile {
  apiKey?: string;
  projectId?: string;
}

let firebaseApiKey = '';
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseConfigFile;
    firebaseApiKey = parsed.apiKey ?? '';
  }
} catch {
  firebaseApiKey = '';
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Lightweight per-user / per-IP sliding window rate limiter for AI endpoints
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

interface AuthenticatedRequest extends Request {
  userId?: string;
}

async function verifyFirebaseUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in to use MarketMate AI features.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  if (!firebaseApiKey) {
    res.status(500).json({ error: 'Authentication verification is not configured.' });
    return;
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!verifyRes.ok) {
      res.status(401).json({ error: 'Your session expired. Please sign in again.' });
      return;
    }

    const data = (await verifyRes.json()) as {
      users?: Array<{ localId?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId) {
      res.status(401).json({ error: 'Unable to verify your account.' });
      return;
    }

    if (!checkRateLimit(user.localId)) {
      res.status(429).json({
        error: 'Too many AI requests in a minute. Please pause briefly and try again.',
      });
      return;
    }

    req.userId = user.localId;
    next();
  } catch {
    res.status(503).json({
      error: 'Could not verify your session right now. Please try again in a moment.',
    });
  }
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function formatBusinessContext(profile: Record<string, unknown> | undefined): string {
  if (!profile || typeof profile !== 'object') {
    return 'Small local business (no detailed profile provided yet).';
  }
  const name = sanitizeString(profile.businessName, 120) || 'Small Business';
  const category = sanitizeString(profile.category, 60) || 'Local Business';
  const location = sanitizeString(profile.location, 120) || 'Local Area';
  const description = sanitizeString(profile.description, 600);
  const products = sanitizeString(profile.productsServices, 500);
  const audience = sanitizeString(profile.targetAudience, 300);
  const goals = Array.isArray(profile.marketingGoals)
    ? profile.marketingGoals.slice(0, 8).map((g) => sanitizeString(g, 80)).filter(Boolean).join(', ')
    : '';
  const platforms = Array.isArray(profile.preferredPlatforms)
    ? profile.preferredPlatforms.slice(0, 6).map((p) => sanitizeString(p, 40)).filter(Boolean).join(', ')
    : '';

  return [
    `Business Name: ${name}`,
    `Category: ${category}`,
    `Location: ${location}`,
    description ? `About: ${description}` : '',
    products ? `Products/Services: ${products}` : '',
    audience ? `Target Audience: ${audience}` : '',
    goals ? `Marketing Goals: ${goals}` : '',
    platforms ? `Preferred Social Platforms: ${platforms}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`TIMEOUT:${label}`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isAuthOrKeyError(message: string): boolean {
  return (
    message === 'GEMINI_API_KEY_MISSING' ||
    message.includes('API_KEY_INVALID') ||
    message.includes('PERMISSION_DENIED') ||
    message.includes('403')
  );
}

function isTransientOrOverloadError(message: string): boolean {
  return (
    message.includes('503') ||
    message.includes('500') ||
    message.includes('429') ||
    message.includes('UNAVAILABLE') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('TIMEOUT:') ||
    message.includes('fetch failed')
  );
}

async function generateWithFallback(
  ai: GoogleGenAI,
  request: {
    contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
    systemInstruction: string;
    responseMimeType?: string;
    responseSchema?: Record<string, unknown>;
  }
) {
  const tryModel = async (model: string, timeoutMs: number) => {
    const thinkingLevel = model === PRIMARY_MODEL ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL;
    const config: Record<string, unknown> = {
      systemInstruction: request.systemInstruction,
      thinkingConfig: { thinkingLevel },
    };
    if (request.responseMimeType) {
      config.responseMimeType = request.responseMimeType;
    }
    if (request.responseSchema) {
      config.responseSchema = request.responseSchema;
    }
    return withTimeout(
      ai.models.generateContent({
        model,
        contents: request.contents,
        config,
      }),
      timeoutMs,
      model
    );
  };

  const skipPrimary = Date.now() < primaryCooldownUntil;

  if (!skipPrimary) {
    try {
      return await tryModel(PRIMARY_MODEL, PRIMARY_TIMEOUT_MS);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (isAuthOrKeyError(msg)) {
        throw err;
      }
      if (isTransientOrOverloadError(msg)) {
        primaryCooldownUntil = Date.now() + PRIMARY_COOLDOWN_MS;
        console.warn(
          `[MarketMate AI] Primary model ${PRIMARY_MODEL} busy/unavailable (${msg.slice(0, 120)}). Switching to ${FALLBACK_MODEL}.`
        );
      } else {
        console.warn(
          `[MarketMate AI] Primary model ${PRIMARY_MODEL} error (${msg.slice(0, 120)}). Retrying with ${FALLBACK_MODEL}.`
        );
      }
    }
  }

  // Fallback model with 1 quick retry for transient glitches
  let lastFallbackError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await tryModel(FALLBACK_MODEL, FALLBACK_TIMEOUT_MS);
    } catch (err) {
      lastFallbackError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (isAuthOrKeyError(msg) || !isTransientOrOverloadError(msg) || attempt === 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  throw lastFallbackError;
}

function safeParseJson<T>(rawText: string | undefined): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw new Error('Empty JSON response from Gemini.');
  }
  return JSON.parse(cleaned) as T;
}

function sendGeminiError(res: Response, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  console.error('[MarketMate AI Server Error]:', message);

  if (message === 'GEMINI_API_KEY_MISSING') {
    res.status(503).json({
      error:
        'AI service is not configured yet. Please check your Gemini API key in Settings > Secrets.',
    });
    return;
  }
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    res.status(503).json({
      error:
        'The Gemini API key could not be authenticated. Please check it in Settings > Secrets.',
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'AI quota limit reached temporarily. Please try again shortly.',
    });
    return;
  }
  if (message.includes('503') || message.includes('UNAVAILABLE') || message.includes('TIMEOUT:')) {
    res.status(503).json({
      error: 'Gemini AI is experiencing high demand right now. Please click Generate again in a few seconds.',
    });
    return;
  }
  res.status(502).json({
    error: 'MarketMate AI could not complete that request right now. Please try again.',
  });
}

async function createServerApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  const UPLOADS_ROOT = path.resolve(__dirname, 'uploads');
  const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
  const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]{1,100}\.(jpg|png|webp)$/;

  function detectImageExt(buf: Buffer): '.jpg' | '.png' | '.webp' | null {
    if (buf.length < 12) return null;
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return '.png';
    if (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return '.webp';
    }
    return null;
  }

  function mimeForFilename(filename: string): string {
    if (filename.endsWith('.png')) return 'image/png';
    if (filename.endsWith('.webp')) return 'image/webp';
    return 'image/jpeg';
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. AI Content Studio
  app.post('/api/ai/content', verifyFirebaseUser, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const productName = sanitizeString(body.productName, 160);
      const productDescription = sanitizeString(body.productDescription, 800);
      const targetAudience = sanitizeString(body.targetAudience, 200);
      const platform = sanitizeString(body.platform, 40);
      const tone = sanitizeString(body.tone, 40);
      const contentType = sanitizeString(body.contentType, 80);

      if (!productName || !platform || !tone || !contentType) {
        res.status(400).json({
          error: 'Please fill in the product name, platform, tone, and content type.',
        });
        return;
      }

      const businessCtx = formatBusinessContext(body.businessProfile as Record<string, unknown>);
      const ai = getAiClient();

      const prompt = `Create 3 distinct, ready-to-publish marketing content options for a small business.

Business Profile:
${businessCtx}

Content Request:
- Product or Service: ${productName}
- Product Details: ${productDescription || 'Not specified — tailor to the business profile.'}
- Target Audience: ${targetAudience || 'General local customers'}
- Platform: ${platform}
- Tone: ${tone}
- Content Type: ${contentType}

Guidelines:
- Write clear, warm, practical copy tailored for ${platform} in a ${tone} tone.
- Avoid generic marketing buzzwords and keep language natural for real small-business customers.
- For WhatsApp messages, keep hashtags minimal (1-2) and focus on friendly, direct messaging.
- Include a concrete call to action and practical posting time advice for each option.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          'You are MarketMate AI, a practical marketing copywriter for local small businesses. Return clean JSON matching the requested schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            variants: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  angle: {
                    type: Type.STRING,
                    description:
                      'Short 2-4 word label for this angle (e.g., Storytelling, Direct Offer, Community Focus).',
                  },
                  caption: {
                    type: Type.STRING,
                    description: 'The complete marketing caption or message body.',
                  },
                  hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Relevant hashtags without duplicates, each starting with #.',
                  },
                  callToAction: {
                    type: Type.STRING,
                    description: 'Clear single-line call to action.',
                  },
                  bestTimeToPost: {
                    type: Type.STRING,
                    description: 'Suggested posting window (e.g., Thu 11:30 AM).',
                  },
                },
                required: ['angle', 'caption', 'hashtags', 'callToAction', 'bestTimeToPost'],
              },
            },
          },
          required: ['variants'],
        },
      });

      const parsed = safeParseJson<{ variants?: Array<Record<string, unknown>> }>(response.text);
      const rawVariants = Array.isArray(parsed.variants) ? parsed.variants : [];
      const variants = rawVariants
        .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === 'object'))
        .map((v, idx) => ({
          angle: sanitizeString(v.angle, 80) || `Option ${idx + 1}`,
          caption: sanitizeString(v.caption, 3000),
          hashtags: Array.isArray(v.hashtags)
            ? v.hashtags
                .map((h) => sanitizeString(h, 60))
                .filter(Boolean)
                .map((h) => (h.startsWith('#') ? h : `#${h}`))
                .slice(0, 15)
            : [],
          callToAction: sanitizeString(v.callToAction, 240),
          bestTimeToPost: sanitizeString(v.bestTimeToPost, 80) || 'Mid-morning',
        }))
        .filter((v) => v.caption.length > 0);

      if (variants.length === 0) {
        throw new Error('Empty variants response from Gemini.');
      }

      res.json({ variants });
    } catch (err) {
      sendGeminiError(res, err);
    }
  });

  // 2. AI Campaign Suggestions
  app.post('/api/ai/campaign', verifyFirebaseUser, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const campaignName = sanitizeString(body.campaignName, 140);
      const product = sanitizeString(body.product, 160);
      const objective = sanitizeString(body.objective, 160);
      const targetAudience = sanitizeString(body.targetAudience, 200);
      const platform = sanitizeString(body.platform, 60);
      const budget = Number(body.budget) || 0;
      const startDate = sanitizeString(body.startDate, 30);
      const endDate = sanitizeString(body.endDate, 30);

      if (!campaignName || !product || !objective) {
        res.status(400).json({
          error: 'Please enter a campaign name, product, and objective before generating an AI plan.',
        });
        return;
      }

      const businessCtx = formatBusinessContext(body.businessProfile as Record<string, unknown>);
      const ai = getAiClient();

      const prompt = `Build an actionable, realistic small-business marketing campaign plan.

Business Profile:
${businessCtx}

Campaign Details:
- Campaign Name: ${campaignName}
- Featured Product/Service: ${product}
- Objective: ${objective}
- Target Audience: ${targetAudience || 'Local customers'}
- Primary Platform: ${platform || 'Instagram'}
- Total Budget: $${budget}
- Campaign Dates: ${startDate || 'Flexible start'} to ${endDate || 'Flexible end'}

Deliver a concise, non-technical plan a small business owner can execute immediately without an agency.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          'You are MarketMate AI, a small-business campaign strategist. Give practical, realistic recommendations with percentages summing to 100 in budgetAllocation.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategy: { type: Type.STRING, description: 'Clear 2-3 sentence campaign strategy summary.' },
            targetAudience: { type: Type.STRING, description: 'Focused audience profile and why this campaign resonates with them.' },
            contentIdeas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  format: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ['title', 'format', 'description'],
              },
            },
            postingSchedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timing: { type: Type.STRING },
                  channel: { type: Type.STRING },
                  action: { type: Type.STRING },
                },
                required: ['timing', 'channel', 'action'],
              },
            },
            budgetAllocation: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  percentage: { type: Type.NUMBER },
                  rationale: { type: Type.STRING },
                },
                required: ['category', 'percentage', 'rationale'],
              },
            },
            expectedObjectives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'strategy',
            'targetAudience',
            'contentIdeas',
            'postingSchedule',
            'budgetAllocation',
            'expectedObjectives',
          ],
        },
      });

      const rawPlan = safeParseJson<Record<string, unknown>>(response.text);
      const plan = {
        strategy: sanitizeString(rawPlan.strategy, 1500),
        targetAudience: sanitizeString(rawPlan.targetAudience, 800),
        contentIdeas: Array.isArray(rawPlan.contentIdeas) ? rawPlan.contentIdeas : [],
        postingSchedule: Array.isArray(rawPlan.postingSchedule) ? rawPlan.postingSchedule : [],
        budgetAllocation: Array.isArray(rawPlan.budgetAllocation) ? rawPlan.budgetAllocation : [],
        expectedObjectives: Array.isArray(rawPlan.expectedObjectives) ? rawPlan.expectedObjectives : [],
      };
      res.json({ plan });
    } catch (err) {
      sendGeminiError(res, err);
    }
  });

  // 3. AI Offers & Promotions Generator
  app.post('/api/ai/offers', verifyFirebaseUser, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const product = sanitizeString(body.product, 160);
      const productPrice = sanitizeString(body.productPrice, 40);
      const businessCategory = sanitizeString(body.businessCategory, 80);
      const marketingObjective = sanitizeString(body.marketingObjective, 140);
      const targetAudience = sanitizeString(body.targetAudience, 180);

      if (!product || !marketingObjective) {
        res.status(400).json({
          error: 'Please enter a product and marketing objective to generate promotional offers.',
        });
        return;
      }

      const businessCtx = formatBusinessContext(body.businessProfile as Record<string, unknown>);
      const ai = getAiClient();

      const prompt = `Generate 6 distinct, profitable promotional offer ideas tailored to this small business.

Business Profile:
${businessCtx}

Offer Inputs:
- Product/Service: ${product}
- Standard Price: ${productPrice || 'Not specified'}
- Business Category: ${businessCategory || 'Small Business'}
- Marketing Objective: ${marketingObjective}
- Target Audience: ${targetAudience || 'Local shoppers'}

Generate exactly one offer for each of these 6 promotion types:
1. Percentage Discount
2. Buy One Get One
3. Festival / Seasonal Offer
4. Bundle Offer
5. Student / Community Discount
6. Limited-Time Flash Offer

Each offer must protect small-business profit margins and include a ready-to-send promotional message.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          'You are MarketMate AI, a retail and local-business promotions specialist. Keep copy crisp, honest, and immediately copy-pasteable.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            offers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  offerType: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  targetAudience: { type: Type.STRING },
                  suggestedDiscount: { type: Type.STRING },
                  marketingMessage: { type: Type.STRING },
                },
                required: [
                  'offerType',
                  'title',
                  'description',
                  'targetAudience',
                  'suggestedDiscount',
                  'marketingMessage',
                ],
              },
            },
          },
          required: ['offers'],
        },
      });

      const parsed = safeParseJson<{ offers?: Array<Record<string, unknown>> }>(response.text);
      const rawOffers = Array.isArray(parsed.offers) ? parsed.offers : [];
      const offers = rawOffers
        .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === 'object'))
        .map((o) => ({
          offerType: sanitizeString(o.offerType, 80) || 'Special Offer',
          title: sanitizeString(o.title, 160) || 'Promotional Offer',
          description: sanitizeString(o.description, 800),
          targetAudience: sanitizeString(o.targetAudience, 200) || 'Local customers',
          suggestedDiscount: sanitizeString(o.suggestedDiscount, 80) || 'Special deal',
          marketingMessage: sanitizeString(o.marketingMessage, 1500),
        }))
        .filter((o) => o.title.length > 0 || o.marketingMessage.length > 0);

      if (offers.length === 0) {
        throw new Error('Empty offers response from Gemini.');
      }

      res.json({ offers });
    } catch (err) {
      sendGeminiError(res, err);
    }
  });

  // 4. AI Performance Assistant (Analytics)
  app.post('/api/ai/analytics-insights', verifyFirebaseUser, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const dateRange = sanitizeString(body.dateRange, 40) || 'Last 30 days';
      const businessCtx = formatBusinessContext(body.businessProfile as Record<string, unknown>);
      const metricsSummary = JSON.stringify(body.metrics ?? {}).slice(0, 3000);
      const campaignsSummary = JSON.stringify(body.campaigns ?? []).slice(0, 2000);

      const ai = getAiClient();

      const prompt = `Analyze this demo marketing analytics dataset for the small business below and provide 4 clear, prioritized recommendations.

Business Profile:
${businessCtx}

Selected Period: ${dateRange}
Simulated Analytics Snapshot:
${metricsSummary}

Current Workspace Campaigns:
${campaignsSummary}

IMPORTANT: Clearly acknowledge that these observations are based on the current demo analytics dataset. Never invent numbers that are not in the snapshot above. Give simple, practical next steps a non-technical owner can take this week.`;

      const response = await generateWithFallback(ai, {
        contents: prompt,
        systemInstruction:
          'You are MarketMate AI Performance Assistant. Be concise, honest about demo data, and strictly grounded in the provided metrics.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: 'Two-sentence plain-language summary of current performance in this demo dataset.' },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  metricBasis: { type: Type.STRING, description: 'The exact metric comparison from the dataset supporting this recommendation.' },
                  action: { type: Type.STRING, description: 'Concrete next step for the business owner.' },
                  priority: { type: Type.STRING, description: 'High, Medium, or Quick Win' },
                },
                required: ['title', 'metricBasis', 'action', 'priority'],
              },
            },
          },
          required: ['summary', 'recommendations'],
        },
      });

      const parsed = safeParseJson<{ summary?: unknown; recommendations?: unknown[] }>(response.text);
      res.json({
        summary: sanitizeString(parsed.summary, 1000) || 'Performance summary ready.',
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      });
    } catch (err) {
      sendGeminiError(res, err);
    }
  });

  // 5. Contextual AI Marketing Assistant Chat
  app.post('/api/ai/assistant', verifyFirebaseUser, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const newMessage = sanitizeString(body.message, 1500);
      if (!newMessage) {
        res.status(400).json({ error: 'Please enter a message.' });
        return;
      }

      const businessCtx = formatBusinessContext(body.businessProfile as Record<string, unknown>);
      const campaignsList = Array.isArray(body.campaigns)
        ? body.campaigns
            .slice(0, 10)
            .map((c: unknown) => {
              const item = c as Record<string, unknown>;
              return `- ${sanitizeString(item.name, 80)} (${sanitizeString(item.status, 20)}, ${sanitizeString(item.platform, 30)}, Budget $${Number(item.budget) || 0})`;
            })
            .join('\n')
        : 'No campaigns saved yet.';

      const rawHistory = Array.isArray(body.history) ? body.history.slice(-12) : [];
      const historyContents = rawHistory
        .map((m: unknown) => {
          const msg = m as Record<string, unknown>;
          const role = msg.role === 'model' ? 'model' : 'user';
          const text = sanitizeString(msg.text, 1500);
          return text ? { role, parts: [{ text }] } : null;
        })
        .filter((item): item is { role: 'user' | 'model'; parts: Array<{ text: string }> } => item !== null);

      const ai = getAiClient();

      const systemInstruction = `You are MarketMate AI, a friendly, sharp marketing advisor built specifically for small business owners.

Active Business Profile:
${businessCtx}

Current Campaigns:
${campaignsList}

How to respond:
- Use simple, everyday language with zero agency jargon.
- Always tailor your advice specifically to this business's name, category, location, products, and target audience.
- Help with social content ideas, campaign plans, customer segments, promotional offers, and improving performance.
- Keep responses well-structured, concise (usually under 220 words unless they ask for long copy), and actionable.
- If referencing analytics, remind them when data is simulated/demo rather than live ad-account data.`;

      const response = await generateWithFallback(ai, {
        contents: [...historyContents, { role: 'user', parts: [{ text: newMessage }] }],
        systemInstruction,
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        throw new Error('Empty reply from Gemini.');
      }

      res.json({ reply });
    } catch (err) {
      sendGeminiError(res, err);
    }
  });

  // 6. Authenticated Product Image Upload
  app.post(
    '/api/uploads/product-image',
    verifyFirebaseUser,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const uid = req.userId ?? '';
        if (!SAFE_ID_RE.test(uid)) {
          res.status(401).json({ error: 'Invalid user session.' });
          return;
        }

        const body = req.body as { dataUrl?: unknown };
        if (typeof body.dataUrl !== 'string') {
          res.status(400).json({ error: 'Please select a valid image file.' });
          return;
        }

        const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
          body.dataUrl.trim()
        );
        if (!match) {
          res.status(400).json({
            error: 'Unsupported image format. Please upload a JPG, PNG, or WebP photo.',
          });
          return;
        }

        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.length === 0 || buffer.length > 1_200_000) {
          res.status(400).json({
            error: 'Image is too large after compression. Please choose a smaller photo.',
          });
          return;
        }

        const verifiedExt = detectImageExt(buffer);
        if (!verifiedExt) {
          res.status(400).json({
            error: 'File content is not a valid JPG, PNG, or WebP image.',
          });
          return;
        }

        const filename = `prod_${crypto.randomUUID().replace(/-/g, '')}${verifiedExt}`;
        const userDir = path.resolve(UPLOADS_ROOT, uid);
        const targetPath = path.resolve(userDir, filename);

        if (
          !userDir.startsWith(UPLOADS_ROOT + path.sep) ||
          !targetPath.startsWith(userDir + path.sep)
        ) {
          res.status(400).json({ error: 'Invalid upload destination.' });
          return;
        }

        fs.mkdirSync(userDir, { recursive: true });
        fs.writeFileSync(targetPath, buffer);

        res.json({ imageUrl: `/api/uploads/${uid}/${filename}` });
      } catch (err) {
        console.error('[Upload Error]:', err);
        res.status(500).json({ error: 'Could not save product image. Please try again.' });
      }
    }
  );

  // Serve Uploaded Product Image
  app.get('/api/uploads/:uid/:filename', (req: Request, res: Response) => {
    const uid = String(req.params.uid ?? '');
    const filename = String(req.params.filename ?? '');
    if (!SAFE_ID_RE.test(uid) || !SAFE_FILENAME_RE.test(filename)) {
      res.status(404).end();
      return;
    }

    const userDir = path.resolve(UPLOADS_ROOT, uid);
    const targetPath = path.resolve(userDir, filename);
    if (
      !userDir.startsWith(UPLOADS_ROOT + path.sep) ||
      !targetPath.startsWith(userDir + path.sep) ||
      !fs.existsSync(targetPath)
    ) {
      res.status(404).end();
      return;
    }

    res.setHeader('Content-Type', mimeForFilename(filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(targetPath);
  });

  // Delete Own Uploaded Product Image
  app.delete(
    '/api/uploads/:uid/:filename',
    verifyFirebaseUser,
    (req: AuthenticatedRequest, res: Response) => {
      const uid = String(req.params.uid ?? '');
      const filename = String(req.params.filename ?? '');
      if (req.userId !== uid) {
        res.status(403).json({ error: 'You can only remove your own product images.' });
        return;
      }
      if (!SAFE_ID_RE.test(uid) || !SAFE_FILENAME_RE.test(filename)) {
        res.status(400).json({ error: 'Invalid image path.' });
        return;
      }

      const userDir = path.resolve(UPLOADS_ROOT, uid);
      const targetPath = path.resolve(userDir, filename);
      if (
        !userDir.startsWith(UPLOADS_ROOT + path.sep) ||
        !targetPath.startsWith(userDir + path.sep)
      ) {
        res.status(400).json({ error: 'Invalid image path.' });
        return;
      }

      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
      res.json({ ok: true });
    }
  );

  // Vite dev middleware or static production build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`MarketMate AI server listening on http://0.0.0.0:${port}`);
  });
}

createServerApp().catch((err) => {
  console.error('Failed to start MarketMate AI server:', err);
  process.exit(1);
});
