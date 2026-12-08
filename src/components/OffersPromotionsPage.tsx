import { useEffect, useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Copy,
  Loader2,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  type BusinessCategory,
  type BusinessProfile,
  type GeneratedOffer,
  type Product,
  type SavedOffer,
} from '../types';
import { generatePromotionalOffers } from '../lib/api';

interface OffersPromotionsPageProps {
  businessProfile: BusinessProfile;
  products: Product[];
  selectedProduct?: Product | null;
  onClearSelectedProduct?: () => void;
  onNavigateToProducts?: () => void;
  savedOffers: SavedOffer[];
  onSaveOffer: (
    offer: Omit<SavedOffer, 'id' | 'ownerId' | 'businessId' | 'createdAt'>
  ) => Promise<void>;
  onDeleteOffer: (id: string) => Promise<void>;
}

const OBJECTIVE_PRESETS = [
  'Fill quieter weekday hours',
  'Boost weekend foot traffic',
  'Increase average order size',
  'Attract new local customers',
  'Clear seasonal inventory',
];

export function OffersPromotionsPage({
  businessProfile,
  products,
  selectedProduct,
  onClearSelectedProduct,
  onNavigateToProducts,
  savedOffers,
  onSaveOffer,
  onDeleteOffer,
}: OffersPromotionsPageProps) {
  const firstProduct = (businessProfile.productsServices ?? '').split(',')[0]?.trim() || '';

  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState<string | null>(
    selectedProduct?.id ?? null
  );
  const [product, setProduct] = useState(
    selectedProduct?.name || products[0]?.name || firstProduct
  );
  const [productPrice, setProductPrice] = useState(
    selectedProduct?.price || products[0]?.price || '$18'
  );
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>(
    businessProfile.category
  );
  const [marketingObjective, setMarketingObjective] = useState(OBJECTIVE_PRESETS[0]);
  const [targetAudience, setTargetAudience] = useState(businessProfile.targetAudience || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offers, setOffers] = useState<GeneratedOffer[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [savedIndexes, setSavedIndexes] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'generator' | 'saved'>('generator');

  useEffect(() => {
    if (!selectedProduct) return;
    setSelectedCatalogProductId(selectedProduct.id);
    setProduct(selectedProduct.name);
    if (selectedProduct.price) setProductPrice(selectedProduct.price);
    setActiveTab('generator');
    onClearSelectedProduct?.();
  }, [selectedProduct, onClearSelectedProduct]);

  const activeCatalogProduct =
    products.find((p) => p.id === selectedCatalogProductId) ||
    products.find((p) => p.name.toLowerCase() === product.trim().toLowerCase()) ||
    null;

  const pickCatalogProduct = (p: Product) => {
    setSelectedCatalogProductId(p.id);
    setProduct(p.name);
    if (p.price) setProductPrice(p.price);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product.trim() || !marketingObjective.trim()) {
      setError('Please enter your product name and marketing objective.');
      return;
    }

    setLoading(true);
    setError(null);
    setSavedIndexes([]);
    setActiveTab('generator');

    try {
      const res = await generatePromotionalOffers({
        businessProfile,
        product: product.trim(),
        productPrice: productPrice.trim(),
        businessCategory,
        marketingObjective: marketingObjective.trim(),
        targetAudience: targetAudience.trim(),
      });
      setOffers(Array.isArray(res?.offers) ? res.offers : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate promotional offers right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setError('Clipboard access was blocked by your browser.');
    }
  };

  const handleSave = async (idx: number) => {
    const offer = offers[idx];
    setSavingIdx(idx);
    try {
      await onSaveOffer({
        product: product.trim(),
        productPrice: productPrice.trim(),
        offerType: offer.offerType,
        title: offer.title,
        description: offer.description,
        targetAudience: offer.targetAudience,
        suggestedDiscount: offer.suggestedDiscount,
        marketingMessage: offer.marketingMessage,
      });
      setSavedIndexes((prev) => [...prev, idx]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save promotional offer.');
    } finally {
      setSavingIdx(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
          >
            Offers &amp; Promotions
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Generate margin-smart discounts, bundles, and seasonal promotions with ready-to-send
            messages.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/[0.05] border border-white/[0.08] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'generator'
                ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                : 'text-[#9EB3A7] hover:text-white'
            }`}
          >
            Offer Generator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'saved'
                ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                : 'text-[#9EB3A7] hover:text-white'
            }`}
          >
            Saved Offers ({savedOffers.length})
          </button>
        </div>
      </div>

      {activeTab === 'saved' ? (
        savedOffers.length === 0 ? (
          <div className="border border-white/[0.09] rounded-2xl p-12 text-center figma-surface-3d">
            <p className="text-base font-bold text-white mb-1">No saved offers yet</p>
            <p className="text-sm text-[#9EB3A7] mb-5">
              Generate promotional ideas and save the ones you plan to run this month.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('generator')}
              className="px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold figma-btn-lime-3d"
            >
              Generate Offers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedOffers.map((item) => (
              <article
                key={item.id}
                className="border border-white/[0.09] rounded-2xl p-6 flex flex-col justify-between figma-surface-3d"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7E978B] mb-2">
                    <span>
                      {item.offerType} · {item.product}
                      {item.productPrice ? ` (${item.productPrice})` : ''}
                    </span>
                    <span className="font-mono font-semibold text-[#C6E8A0]">
                      {item.suggestedDiscount}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mb-1.5">{item.title}</h2>
                  <p className="text-xs text-[#9EB3A7] leading-relaxed mb-4">
                    {item.description}
                  </p>
                  <div className="pt-3 border-t border-white/[0.08] space-y-2">
                    <div className="text-xs text-[#7E978B]">
                      Audience:{' '}
                      <span className="text-[#E6EFEA] font-medium">{item.targetAudience}</span>
                    </div>
                    <p className="text-sm text-[#F4F7F5] bg-[#091712] border border-white/10 rounded-xl p-3.5 leading-relaxed">
                      {item.marketingMessage}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.marketingMessage, `saved-${item.id}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/80"
                  >
                    {copiedKey === `saved-${item.id}` ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Message
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteOffer(item.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#7E978B] hover:text-[#FCA5A5]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-4 border border-white/[0.09] rounded-2xl p-6 space-y-4 figma-surface-3d"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-sm font-semibold text-[#E6EFEA]">
                  Product or service
                </label>
                {onNavigateToProducts && (
                  <button
                    type="button"
                    onClick={onNavigateToProducts}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C6E8A0] hover:underline"
                  >
                    <Camera className="w-3 h-3" />
                    {products.length > 0 ? 'Products' : 'Add photo'}
                  </button>
                )}
              </div>

              {activeCatalogProduct?.imageUrl && (
                <div className="mb-2.5 flex items-center gap-3 p-2 rounded-2xl bg-[#091712] border border-white/10">
                  <img
                    src={activeCatalogProduct.imageUrl}
                    alt={activeCatalogProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#145C45]/20"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {activeCatalogProduct.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#C6E8A0]">
                      {activeCatalogProduct.price || activeCatalogProduct.category}
                    </div>
                  </div>
                </div>
              )}

              <input
                type="text"
                required
                maxLength={160}
                value={product}
                onChange={(e) => {
                  setProduct(e.target.value);
                  setSelectedCatalogProductId(null);
                }}
                placeholder="e.g., Signature Coffee & Pastry Combo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
              />

              {products.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {products.slice(0, 5).map((item) => {
                    const isSelected = activeCatalogProduct?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => pickCatalogProduct(item)}
                        className={`pl-1.5 pr-2.5 py-1 rounded-xl border text-[11px] font-medium transition-colors inline-flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#145C45]/60 border-[#C6E8A0]/50 text-[#C6E8A0]'
                            : 'bg-white/[0.04] border-white/10 text-[#9EB3A7] hover:text-white'
                        }`}
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-4 h-4 rounded object-cover shrink-0"
                          />
                        ) : (
                          <ShoppingBag className="w-3 h-3 text-[#C6E8A0] shrink-0" />
                        )}
                        <span className="max-w-[110px] truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
                  Product price
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  placeholder="e.g., $24"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm font-mono text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
                  Category
                </label>
                <select
                  value={businessCategory}
                  onChange={(e) => setBusinessCategory(e.target.value as BusinessCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#0B1B15] text-white">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
                Marketing objective
              </label>
              <input
                type="text"
                required
                maxLength={140}
                value={marketingObjective}
                onChange={(e) => setMarketingObjective(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {OBJECTIVE_PRESETS.map((obj) => (
                  <button
                    key={obj}
                    type="button"
                    onClick={() => setMarketingObjective(obj)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                      marketingObjective === obj
                        ? 'bg-[#145C45]/60 border-[#C6E8A0]/50 text-[#C6E8A0]'
                        : 'bg-white/[0.04] border-white/10 text-[#9EB3A7] hover:text-white'
                    }`}
                  >
                    {obj}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
                Target audience
              </label>
              <input
                type="text"
                maxLength={180}
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., Local students & office commuters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 transition-all flex items-center justify-center gap-2 figma-btn-lime-3d"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating 6 offer ideas...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Promotional Offers
                </>
              )}
            </button>
          </form>

          {/* Output Offers */}
          <div className="lg:col-span-8 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#2B1215] border border-[#7F2A32] text-sm text-[#FCA5A5]"
              >
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="border border-white/[0.09] rounded-2xl p-6 animate-pulse space-y-3 figma-surface-3d"
                  >
                    <div className="h-3 w-28 bg-white/10 rounded" />
                    <div className="h-5 w-3/4 bg-white/[0.07] rounded" />
                    <div className="h-16 w-full bg-white/[0.05] rounded" />
                  </div>
                ))}
              </div>
            ) : offers.length === 0 ? (
              <div className="border border-white/[0.09] rounded-2xl p-10 text-center figma-surface-3d">
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl font-semibold text-white mb-1.5"
                >
                  Build profitable promotions in seconds
                </h2>
                <p className="text-sm text-[#9EB3A7] max-w-md mx-auto">
                  Enter a product and price on the left to generate six ready-to-use promotions:
                  percentage discount, BOGO, festival offer, bundle, student discount, and
                  limited-time flash deal.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((offer, idx) => {
                  const isSaved = savedIndexes.includes(idx);
                  return (
                    <article
                      key={idx}
                      className="border border-white/[0.09] rounded-2xl p-6 flex flex-col justify-between figma-surface-3d"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <span className="text-[#9EB3A7] font-medium">{offer.offerType}</span>
                          <span className="font-mono font-semibold text-[#C6E8A0]">
                            {offer.suggestedDiscount}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-white mb-1.5">{offer.title}</h2>
                        <p className="text-xs text-[#9EB3A7] leading-relaxed mb-3">
                          {offer.description}
                        </p>
                        <div className="text-[11px] text-[#7E978B] mb-3">
                          Best for:{' '}
                          <span className="text-[#E6EFEA] font-medium">
                            {offer.targetAudience}
                          </span>
                        </div>
                        <div className="bg-[#091712] border border-white/10 rounded-xl p-3.5 text-xs text-[#F4F7F5] leading-relaxed">
                          {offer.marketingMessage}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(offer.marketingMessage, `offer-${idx}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/80"
                        >
                          {copiedKey === `offer-${idx}` ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Message
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isSaved || savingIdx === idx}
                          onClick={() => handleSave(idx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.11] disabled:opacity-60"
                        >
                          {isSaved ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#C6E8A0]" />
                              Saved
                            </>
                          ) : savingIdx === idx ? (
                            'Saving...'
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" />
                              Save
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
