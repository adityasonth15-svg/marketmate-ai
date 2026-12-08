import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import {
  auth,
  clearAssistantHistory,
  createCampaign,
  createProduct,
  deleteCampaign,
  deleteContentItem,
  deleteOffer,
  deleteProduct,
  fetchAssistantMessages,
  fetchBusinessProfile,
  fetchCampaigns,
  fetchContentItems,
  fetchOffers,
  fetchProducts,
  saveAssistantMessage,
  saveBusinessProfile,
  saveContentItem,
  saveOffer,
  updateCampaign,
  updateProduct,
} from './lib/firebase';
import { deleteUploadedProductImage } from './lib/api';
import { getSampleStarterCampaigns } from './data/demoData';
import type {
  AppPage,
  AssistantMessage,
  BusinessProfile,
  Campaign,
  ContentItem,
  Product,
  SavedOffer,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { OnboardingPage } from './components/OnboardingPage';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { OverviewPage } from './components/OverviewPage';
import { ProductsPage } from './components/ProductsPage';
import { ContentStudioPage } from './components/ContentStudioPage';
import { CampaignPlannerPage } from './components/CampaignPlannerPage';
import { CustomerInsightsPage } from './components/CustomerInsightsPage';
import { OffersPromotionsPage } from './components/OffersPromotionsPage';
import { AnalyticsPage } from './components/AnalyticsPage';
import { AssistantPage } from './components/AssistantPage';
import { SettingsPage } from './components/SettingsPage';

function MarketMateApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<null | 'signin' | 'signup'>(null);

  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [savedOffers, setSavedOffers] = useState<SavedOffer[]>([]);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([]);
  const [activePage, setActivePage] = useState<AppPage>('overview');
  const [selectedProductForTool, setSelectedProductForTool] = useState<Product | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthView(null);
      } else {
        setBusinessProfile(null);
        setProducts([]);
        setCampaigns([]);
        setContentItems([]);
        setSavedOffers([]);
        setAssistantMessages([]);
        setSelectedProductForTool(null);
      }
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;

  const refreshWorkspaceData = useCallback(async (targetUid: string, showFullLoader: boolean) => {
    if (showFullLoader) setLoadingWorkspace(true);
    setWorkspaceError(null);
    try {
      const profile = await fetchBusinessProfile(targetUid);
      setBusinessProfile(profile);

      if (profile?.onboardingCompleted) {
        const [prods, camps, items, offers, msgs] = await Promise.all([
          fetchProducts(targetUid),
          fetchCampaigns(targetUid),
          fetchContentItems(targetUid),
          fetchOffers(targetUid),
          fetchAssistantMessages(targetUid),
        ]);
        setProducts(prods);
        setCampaigns(camps);
        setContentItems(items);
        setSavedOffers(offers);
        setAssistantMessages(msgs);
      }
    } catch (err) {
      console.error('Failed to load workspace:', err);
      setWorkspaceError(
        'Could not load your saved workspace data. Please pull to refresh or sign in again.'
      );
    } finally {
      if (showFullLoader) setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !uid) return;
    void refreshWorkspaceData(uid, true);
  }, [authReady, uid, refreshWorkspaceData]);

  const handleSignOut = async () => {
    await signOut(auth);
    setActivePage('overview');
    setAuthView(null);
  };

  if (!authReady || (user && loadingWorkspace)) {
    return (
      <div className="min-h-screen bg-[#081410] flex flex-col items-center justify-center gap-3 text-sm text-[#9EB3A7]">
        <Loader2 className="w-6 h-6 animate-spin text-[#C6E8A0]" />
        <span>Loading MarketMate AI...</span>
      </div>
    );
  }

  // Signed-out views
  if (!user) {
    if (authView) {
      return <AuthPage mode={authView} onBack={() => setAuthView(null)} />;
    }
    return (
      <LandingPage
        onGetStarted={() => setAuthView('signup')}
        onSignIn={() => setAuthView('signin')}
      />
    );
  }

  // Authenticated but onboarding not completed yet
  if (!businessProfile || !businessProfile.onboardingCompleted) {
    return (
      <OnboardingPage
        uid={user.uid}
        userEmail={user.email ?? ''}
        onComplete={(savedProfile) => {
          setBusinessProfile(savedProfile);
          setActivePage('overview');
        }}
        onSignOut={handleSignOut}
      />
    );
  }

  const handleSeedSampleCampaigns = async () => {
    const samples = getSampleStarterCampaigns(
      businessProfile.businessName,
      businessProfile.productsServices
    );
    const created: Campaign[] = [];
    for (const s of samples) {
      const c = await createCampaign(user.uid, s);
      created.push(c);
    }
    setCampaigns((prev) => [...created, ...prev]);
  };

  const handlePromoteProduct = (product: Product, target: 'studio' | 'offers') => {
    setSelectedProductForTool(product);
    setActivePage(target);
  };

  const handleToggleProductFeatured = async (product: Product) => {
    const nextFeatured = !product.featured;
    await updateProduct(user.uid, product.id, { featured: nextFeatured });
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, featured: nextFeatured } : p))
    );
  };

  return (
    <WorkspaceLayout
      activePage={activePage}
      onNavigate={setActivePage}
      businessProfile={businessProfile}
      userEmail={user.email ?? ''}
      userPhotoURL={user.photoURL}
      products={products}
      campaigns={campaigns}
      contentItems={contentItems}
      savedOffers={savedOffers}
      onRefresh={() => refreshWorkspaceData(user.uid, false)}
      onSignOut={handleSignOut}
    >
      {workspaceError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
        >
          {workspaceError}
        </div>
      )}

      {activePage === 'overview' && (
        <OverviewPage
          businessProfile={businessProfile}
          products={products}
          campaigns={campaigns}
          contentItems={contentItems}
          savedOffers={savedOffers}
          onNavigate={setActivePage}
          onToggleProductFeatured={handleToggleProductFeatured}
          onPromoteProduct={handlePromoteProduct}
          onSeedSampleCampaigns={handleSeedSampleCampaigns}
        />
      )}

      {activePage === 'products' && (
        <ProductsPage
          businessProfile={businessProfile}
          products={products}
          onCreateProduct={async (input) => {
            const created = await createProduct(user.uid, input);
            setProducts((prev) => [created, ...prev]);
          }}
          onUpdateProduct={async (id, updates) => {
            await updateProduct(user.uid, id, updates);
            setProducts((prev) =>
              prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
            );
          }}
          onDeleteProduct={async (product) => {
            await deleteProduct(user.uid, product.id);
            if (product.imageUrl) {
              void deleteUploadedProductImage(product.imageUrl);
            }
            setProducts((prev) => prev.filter((p) => p.id !== product.id));
          }}
          onPromoteProduct={handlePromoteProduct}
        />
      )}

      {activePage === 'studio' && (
        <ContentStudioPage
          businessProfile={businessProfile}
          products={products}
          selectedProduct={selectedProductForTool}
          onClearSelectedProduct={() => setSelectedProductForTool(null)}
          onNavigateToProducts={() => setActivePage('products')}
          savedItems={contentItems}
          onSaveItem={async (item) => {
            const saved = await saveContentItem(user.uid, item);
            setContentItems((prev) => [saved, ...prev]);
          }}
          onDeleteItem={async (id) => {
            await deleteContentItem(user.uid, id);
            setContentItems((prev) => prev.filter((item) => item.id !== id));
          }}
        />
      )}

      {activePage === 'campaigns' && (
        <CampaignPlannerPage
          businessProfile={businessProfile}
          campaigns={campaigns}
          onCreateCampaign={async (input) => {
            const created = await createCampaign(user.uid, input);
            setCampaigns((prev) => [created, ...prev]);
          }}
          onUpdateCampaign={async (id, updates) => {
            await updateCampaign(user.uid, id, updates);
            setCampaigns((prev) =>
              prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
            );
          }}
          onDeleteCampaign={async (id) => {
            await deleteCampaign(user.uid, id);
            setCampaigns((prev) => prev.filter((c) => c.id !== id));
          }}
          onSeedSampleCampaigns={handleSeedSampleCampaigns}
        />
      )}

      {activePage === 'insights' && (
        <CustomerInsightsPage
          businessProfile={businessProfile}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'offers' && (
        <OffersPromotionsPage
          businessProfile={businessProfile}
          products={products}
          selectedProduct={selectedProductForTool}
          onClearSelectedProduct={() => setSelectedProductForTool(null)}
          onNavigateToProducts={() => setActivePage('products')}
          savedOffers={savedOffers}
          onSaveOffer={async (offer) => {
            const saved = await saveOffer(user.uid, offer);
            setSavedOffers((prev) => [saved, ...prev]);
          }}
          onDeleteOffer={async (id) => {
            await deleteOffer(user.uid, id);
            setSavedOffers((prev) => prev.filter((o) => o.id !== id));
          }}
        />
      )}

      {activePage === 'analytics' && (
        <AnalyticsPage businessProfile={businessProfile} campaigns={campaigns} />
      )}

      {activePage === 'assistant' && (
        <AssistantPage
          businessProfile={businessProfile}
          campaigns={campaigns}
          messages={assistantMessages}
          onAppendMessages={async (userText, modelText) => {
            const savedUser = await saveAssistantMessage(user.uid, 'user', userText);
            const savedModel = await saveAssistantMessage(user.uid, 'model', modelText);
            setAssistantMessages((prev) => [...prev, savedUser, savedModel]);
          }}
          onClearHistory={async () => {
            await clearAssistantHistory(
              user.uid,
              assistantMessages.map((m) => m.id)
            );
            setAssistantMessages([]);
          }}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          businessProfile={businessProfile}
          userEmail={user.email ?? ''}
          onUpdateProfile={async (updated) => {
            const saved = await saveBusinessProfile(user.uid, updated, true);
            setBusinessProfile(saved);
          }}
          onSignOut={handleSignOut}
        />
      )}
    </WorkspaceLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MarketMateApp />
    </ErrorBoundary>
  );
}
