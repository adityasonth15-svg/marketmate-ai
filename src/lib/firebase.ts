import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  BusinessProfile,
  Campaign,
  CampaignAiPlan,
  CampaignPlatform,
  CampaignStatus,
  ContentItem,
  ContentTone,
  Product,
  SavedOffer,
  SocialPlatform,
  AssistantMessage,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// --- Defensive Payload Sanitization synchronized with firebase-blueprint.json ---
const clampStr = (val: string | undefined, max: number) => (val ?? '').trim().slice(0, max);

const ALLOWED_PLATFORMS: SocialPlatform[] = ['Instagram', 'Facebook', 'WhatsApp', 'LinkedIn'];

function sanitizeAiPlan(plan: CampaignAiPlan | undefined): CampaignAiPlan | undefined {
  if (!plan) return undefined;
  return {
    strategy: clampStr(plan.strategy, 1500),
    targetAudience: clampStr(plan.targetAudience, 800),
    contentIdeas: (plan.contentIdeas ?? []).slice(0, 12).map((item) => ({
      title: clampStr(item.title, 160),
      format: clampStr(item.format, 80),
      description: clampStr(item.description, 400),
    })),
    postingSchedule: (plan.postingSchedule ?? []).slice(0, 14).map((item) => ({
      timing: clampStr(item.timing, 80),
      channel: clampStr(item.channel, 60),
      action: clampStr(item.action, 300),
    })),
    budgetAllocation: (plan.budgetAllocation ?? []).slice(0, 10).map((item) => ({
      category: clampStr(item.category, 100),
      percentage: Math.max(0, Math.min(100, Number(item.percentage) || 0)),
      rationale: clampStr(item.rationale, 300),
    })),
    expectedObjectives: (plan.expectedObjectives ?? [])
      .slice(0, 10)
      .map((obj) => clampStr(obj, 240))
      .filter(Boolean),
  };
}

// --- Business Profile ---
export async function fetchBusinessProfile(uid: string): Promise<BusinessProfile | null> {
  const path = `businesses/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'businesses', uid));
    if (!snap.exists()) return null;
    return snap.data() as BusinessProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveBusinessProfile(
  uid: string,
  profile: Omit<BusinessProfile, 'ownerId' | 'createdAt' | 'updatedAt'>,
  isExisting: boolean
): Promise<BusinessProfile> {
  const path = `businesses/${uid}`;
  const cleanPlatforms = profile.preferredPlatforms
    .filter((p): p is SocialPlatform => ALLOWED_PLATFORMS.includes(p))
    .slice(0, 6);
  const cleanGoals = profile.marketingGoals
    .map((g) => clampStr(g, 80))
    .filter(Boolean)
    .slice(0, 8);

  const sanitizedBase = {
    businessName: clampStr(profile.businessName, 120) || 'My Business',
    category: profile.category,
    location: clampStr(profile.location, 140) || 'Local Area',
    description: clampStr(profile.description, 800),
    productsServices: clampStr(profile.productsServices, 600),
    targetAudience: clampStr(profile.targetAudience, 300),
    marketingGoals: cleanGoals,
    preferredPlatforms: cleanPlatforms,
    onboardingCompleted: Boolean(profile.onboardingCompleted),
  };

  try {
    const ref = doc(db, 'businesses', uid);
    if (isExisting) {
      await updateDoc(ref, {
        ...sanitizedBase,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...sanitizedBase,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ownerId: uid,
      ...sanitizedBase,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null) {
    const obj = ts as { toMillis?: () => number; seconds?: number };
    if (typeof obj.toMillis === 'function') return obj.toMillis();
    if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  }
  return 0;
}

// --- Products Catalog ---
const SAFE_UPLOAD_URL_RE = /^($|\/api\/uploads\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.(jpg|png|webp))$/;

function sanitizeProductImageUrl(url: string | undefined): string {
  const clean = (url ?? '').trim().slice(0, 240);
  return SAFE_UPLOAD_URL_RE.test(clean) ? clean : '';
}

export async function fetchProducts(uid: string): Promise<Product[]> {
  const path = `businesses/${uid}/products`;
  try {
    const q = query(
      collection(db, 'businesses', uid, 'products'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
      .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProduct(
  uid: string,
  input: {
    name: string;
    price: string;
    category: string;
    description: string;
    imageUrl: string;
    featured: boolean;
  }
): Promise<Product> {
  const path = `businesses/${uid}/products`;
  const payload = {
    ownerId: uid,
    businessId: uid,
    name: clampStr(input.name, 120) || 'Untitled Product',
    price: clampStr(input.price, 40),
    category: clampStr(input.category, 60) || 'Featured',
    description: clampStr(input.description, 600),
    imageUrl: sanitizeProductImageUrl(input.imageUrl),
    featured: Boolean(input.featured),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'businesses', uid, 'products'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      businessId: uid,
      name: payload.name,
      price: payload.price,
      category: payload.category,
      description: payload.description,
      imageUrl: payload.imageUrl,
      featured: payload.featured,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProduct(
  uid: string,
  productId: string,
  updates: Partial<{
    name: string;
    price: string;
    category: string;
    description: string;
    imageUrl: string;
    featured: boolean;
  }>
): Promise<void> {
  const path = `businesses/${uid}/products/${productId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.name !== undefined) payload.name = clampStr(updates.name, 120) || 'Product';
  if (updates.price !== undefined) payload.price = clampStr(updates.price, 40);
  if (updates.category !== undefined) payload.category = clampStr(updates.category, 60);
  if (updates.description !== undefined) payload.description = clampStr(updates.description, 600);
  if (updates.imageUrl !== undefined) payload.imageUrl = sanitizeProductImageUrl(updates.imageUrl);
  if (updates.featured !== undefined) payload.featured = Boolean(updates.featured);

  try {
    await updateDoc(doc(db, 'businesses', uid, 'products', productId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(uid: string, productId: string): Promise<void> {
  const path = `businesses/${uid}/products/${productId}`;
  try {
    await deleteDoc(doc(db, 'businesses', uid, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Campaigns ---
export async function fetchCampaigns(uid: string): Promise<Campaign[]> {
  const path = `businesses/${uid}/campaigns`;
  try {
    const q = query(
      collection(db, 'businesses', uid, 'campaigns'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Campaign, 'id'>) }))
      .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCampaign(
  uid: string,
  input: {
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
  }
): Promise<Campaign> {
  const path = `businesses/${uid}/campaigns`;
  const cleanPlan = sanitizeAiPlan(input.aiPlan);
  const payload: Record<string, unknown> = {
    ownerId: uid,
    businessId: uid,
    name: clampStr(input.name, 140) || 'Untitled Campaign',
    product: clampStr(input.product, 160) || 'Featured Product',
    objective: clampStr(input.objective, 180) || 'Drive awareness',
    targetAudience: clampStr(input.targetAudience, 240),
    platform: input.platform,
    budget: Math.max(0, Math.min(1000000, Number(input.budget) || 0)),
    startDate: clampStr(input.startDate, 20),
    endDate: clampStr(input.endDate, 20),
    status: input.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (cleanPlan) {
    payload.aiPlan = cleanPlan;
  }

  try {
    const docRef = await addDoc(collection(db, 'businesses', uid, 'campaigns'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      businessId: uid,
      name: payload.name as string,
      product: payload.product as string,
      objective: payload.objective as string,
      targetAudience: payload.targetAudience as string,
      platform: input.platform,
      budget: payload.budget as number,
      startDate: payload.startDate as string,
      endDate: payload.endDate as string,
      status: input.status,
      ...(cleanPlan ? { aiPlan: cleanPlan } : {}),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCampaign(
  uid: string,
  campaignId: string,
  updates: Partial<{
    name: string;
    product: string;
    objective: string;
    targetAudience: string;
    platform: CampaignPlatform;
    budget: number;
    startDate: string;
    endDate: string;
    status: CampaignStatus;
    aiPlan: CampaignAiPlan;
  }>
): Promise<void> {
  const path = `businesses/${uid}/campaigns/${campaignId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.name !== undefined) payload.name = clampStr(updates.name, 140) || 'Untitled Campaign';
  if (updates.product !== undefined) payload.product = clampStr(updates.product, 160) || 'Product';
  if (updates.objective !== undefined) payload.objective = clampStr(updates.objective, 180) || 'Objective';
  if (updates.targetAudience !== undefined) payload.targetAudience = clampStr(updates.targetAudience, 240);
  if (updates.platform !== undefined) payload.platform = updates.platform;
  if (updates.budget !== undefined) payload.budget = Math.max(0, Math.min(1000000, Number(updates.budget) || 0));
  if (updates.startDate !== undefined) payload.startDate = clampStr(updates.startDate, 20);
  if (updates.endDate !== undefined) payload.endDate = clampStr(updates.endDate, 20);
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.aiPlan !== undefined) payload.aiPlan = sanitizeAiPlan(updates.aiPlan);

  try {
    await updateDoc(doc(db, 'businesses', uid, 'campaigns', campaignId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCampaign(uid: string, campaignId: string): Promise<void> {
  const path = `businesses/${uid}/campaigns/${campaignId}`;
  try {
    await deleteDoc(doc(db, 'businesses', uid, 'campaigns', campaignId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Saved Content Items ---
export async function fetchContentItems(uid: string): Promise<ContentItem[]> {
  const path = `businesses/${uid}/contentItems`;
  try {
    const q = query(
      collection(db, 'businesses', uid, 'contentItems'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ContentItem, 'id'>) }))
      .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveContentItem(
  uid: string,
  input: {
    productName: string;
    platform: SocialPlatform;
    tone: ContentTone;
    contentType: string;
    angle: string;
    caption: string;
    hashtags: string[];
    callToAction: string;
    bestTimeToPost: string;
  }
): Promise<ContentItem> {
  const path = `businesses/${uid}/contentItems`;
  const cleanTags = input.hashtags
    .map((t) => clampStr(t, 60))
    .filter(Boolean)
    .slice(0, 20);

  const payload = {
    ownerId: uid,
    businessId: uid,
    productName: clampStr(input.productName, 160) || 'Product',
    platform: input.platform,
    tone: input.tone,
    contentType: clampStr(input.contentType, 80) || 'Social media caption',
    angle: clampStr(input.angle, 80),
    caption: clampStr(input.caption, 3000) || 'Draft caption',
    hashtags: cleanTags,
    callToAction: clampStr(input.callToAction, 240),
    bestTimeToPost: clampStr(input.bestTimeToPost, 80),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'businesses', uid, 'contentItems'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      businessId: uid,
      productName: payload.productName,
      platform: input.platform,
      tone: input.tone,
      contentType: payload.contentType,
      angle: payload.angle,
      caption: payload.caption,
      hashtags: cleanTags,
      callToAction: payload.callToAction,
      bestTimeToPost: payload.bestTimeToPost,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateContentItem(
  uid: string,
  contentId: string,
  updates: { caption: string; hashtags: string[]; callToAction: string }
): Promise<void> {
  const path = `businesses/${uid}/contentItems/${contentId}`;
  try {
    await updateDoc(doc(db, 'businesses', uid, 'contentItems', contentId), {
      caption: clampStr(updates.caption, 3000) || 'Draft caption',
      hashtags: updates.hashtags.map((h) => clampStr(h, 60)).filter(Boolean).slice(0, 20),
      callToAction: clampStr(updates.callToAction, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContentItem(uid: string, contentId: string): Promise<void> {
  const path = `businesses/${uid}/contentItems/${contentId}`;
  try {
    await deleteDoc(doc(db, 'businesses', uid, 'contentItems', contentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Saved Promotional Offers ---
export async function fetchOffers(uid: string): Promise<SavedOffer[]> {
  const path = `businesses/${uid}/offers`;
  try {
    const q = query(
      collection(db, 'businesses', uid, 'offers'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SavedOffer, 'id'>) }))
      .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveOffer(
  uid: string,
  input: Omit<SavedOffer, 'id' | 'ownerId' | 'businessId' | 'createdAt'>
): Promise<SavedOffer> {
  const path = `businesses/${uid}/offers`;
  const payload = {
    ownerId: uid,
    businessId: uid,
    product: clampStr(input.product, 160) || 'Product',
    productPrice: clampStr(input.productPrice, 40),
    offerType: clampStr(input.offerType, 80) || 'Offer',
    title: clampStr(input.title, 160) || 'Promotional Offer',
    description: clampStr(input.description, 800),
    targetAudience: clampStr(input.targetAudience, 200),
    suggestedDiscount: clampStr(input.suggestedDiscount, 80),
    marketingMessage: clampStr(input.marketingMessage, 1500) || 'Special offer!',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'businesses', uid, 'offers'), payload);
    return {
      id: docRef.id,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteOffer(uid: string, offerId: string): Promise<void> {
  const path = `businesses/${uid}/offers/${offerId}`;
  try {
    await deleteDoc(doc(db, 'businesses', uid, 'offers', offerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- AI Assistant Messages ---
export async function fetchAssistantMessages(uid: string): Promise<AssistantMessage[]> {
  const path = `businesses/${uid}/assistantMessages`;
  try {
    const q = query(
      collection(db, 'businesses', uid, 'assistantMessages'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AssistantMessage, 'id'>) }))
      .sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAssistantMessage(
  uid: string,
  role: 'user' | 'model',
  text: string
): Promise<AssistantMessage> {
  const path = `businesses/${uid}/assistantMessages`;
  const payload = {
    ownerId: uid,
    businessId: uid,
    role,
    text: clampStr(text, 4000) || '...',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'businesses', uid, 'assistantMessages'), payload);
    return {
      id: docRef.id,
      ownerId: uid,
      businessId: uid,
      role,
      text: payload.text,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function clearAssistantHistory(uid: string, messageIds: string[]): Promise<void> {
  const path = `businesses/${uid}/assistantMessages`;
  if (messageIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    messageIds.slice(0, 50).forEach((id) => {
      batch.delete(doc(db, 'businesses', uid, 'assistantMessages', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
