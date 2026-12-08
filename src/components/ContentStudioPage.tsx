import { useEffect, useState } from 'react';
import {
  Bookmark,
  Camera,
  Check,
  Copy,
  Edit3,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CONTENT_TONES,
  CONTENT_TYPES,
  SOCIAL_PLATFORMS,
  type BusinessProfile,
  type ContentItem,
  type ContentTone,
  type ContentType,
  type GeneratedContentVariant,
  type Product,
  type SocialPlatform,
} from '../types';
import { generateMarketingContent } from '../lib/api';

interface ContentStudioPageProps {
  businessProfile: BusinessProfile;
  products: Product[];
  selectedProduct?: Product | null;
  onClearSelectedProduct?: () => void;
  onNavigateToProducts?: () => void;
  savedItems: ContentItem[];
  onSaveItem: (item: {
    productName: string;
    platform: SocialPlatform;
    tone: ContentTone;
    contentType: string;
    angle: string;
    caption: string;
    hashtags: string[];
    callToAction: string;
    bestTimeToPost: string;
  }) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export function ContentStudioPage({
  businessProfile,
  products,
  selectedProduct,
  onClearSelectedProduct,
  onNavigateToProducts,
  savedItems,
  onSaveItem,
  onDeleteItem,
}: ContentStudioPageProps) {
  const productSuggestions = (businessProfile.productsServices ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState<string | null>(
    selectedProduct?.id ?? null
  );
  const [productName, setProductName] = useState(
    selectedProduct?.name || products[0]?.name || productSuggestions[0] || ''
  );
  const [productDescription, setProductDescription] = useState(
    selectedProduct
      ? [selectedProduct.price ? `Price: ${selectedProduct.price}` : '', selectedProduct.description]
          .filter(Boolean)
          .join(' — ')
      : ''
  );
  const [targetAudience, setTargetAudience] = useState(businessProfile.targetAudience || '');
  const [platform, setPlatform] = useState<SocialPlatform>(
    businessProfile.preferredPlatforms?.[0] || 'Instagram'
  );
  const [tone, setTone] = useState<ContentTone>('Friendly');
  const [contentType, setContentType] = useState<ContentType>('Social media caption');

  useEffect(() => {
    if (!selectedProduct) return;
    setSelectedCatalogProductId(selectedProduct.id);
    setProductName(selectedProduct.name);
    const combinedDesc = [
      selectedProduct.price ? `Price: ${selectedProduct.price}` : '',
      selectedProduct.description,
    ]
      .filter(Boolean)
      .join(' — ');
    setProductDescription(combinedDesc);
    setActiveTab('generate');
    onClearSelectedProduct?.();
  }, [selectedProduct, onClearSelectedProduct]);

  const activeCatalogProduct =
    products.find((p) => p.id === selectedCatalogProductId) ||
    products.find((p) => p.name.toLowerCase() === productName.trim().toLowerCase()) ||
    null;

  const pickCatalogProduct = (p: Product) => {
    setSelectedCatalogProductId(p.id);
    setProductName(p.name);
    const combinedDesc = [p.price ? `Price: ${p.price}` : '', p.description]
      .filter(Boolean)
      .join(' — ');
    setProductDescription(combinedDesc);
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<GeneratedContentVariant[]>([]);

  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<{
    caption: string;
    hashtagsText: string;
    callToAction: string;
  }>({ caption: '', hashtagsText: '', callToAction: '' });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [savedIndexes, setSavedIndexes] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'library'>('generate');

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!productName.trim()) {
      setError('Please select or enter a product or service name.');
      return;
    }

    setLoading(true);
    setError(null);
    setEditingIdx(null);
    setSavedIndexes([]);
    setActiveTab('generate');

    try {
      const result = await generateMarketingContent({
        businessProfile,
        productName: productName.trim(),
        productDescription: productDescription.trim(),
        targetAudience: targetAudience.trim(),
        platform,
        tone,
        contentType,
      });
      setVariants(Array.isArray(result?.variants) ? result.variants : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not generate marketing content right now. Please try again.'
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

  const formatVariantForCopy = (v: {
    caption: string;
    hashtags?: string[];
    callToAction?: string;
  }) => {
    const parts = [(v.caption ?? '').trim()];
    if ((v.callToAction ?? '').trim()) parts.push((v.callToAction ?? '').trim());
    const tags = Array.isArray(v.hashtags) ? v.hashtags : [];
    if (tags.length > 0) parts.push(tags.join(' '));
    return parts.filter(Boolean).join('\n\n');
  };

  const startEdit = (idx: number) => {
    const v = variants[idx];
    if (!v) return;
    setEditingIdx(idx);
    setEditDraft({
      caption: v.caption ?? '',
      hashtagsText: Array.isArray(v.hashtags) ? v.hashtags.join(' ') : '',
      callToAction: v.callToAction ?? '',
    });
  };

  const applyEdit = (idx: number) => {
    const cleanTags = editDraft.hashtagsText
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    setVariants((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              caption: editDraft.caption.trim() || item.caption,
              hashtags: cleanTags,
              callToAction: editDraft.callToAction.trim(),
            }
          : item
      )
    );
    setEditingIdx(null);
  };

  const handleSaveVariant = async (idx: number) => {
    const v = variants[idx];
    setSavingIdx(idx);
    try {
      await onSaveItem({
        productName: productName.trim(),
        platform,
        tone,
        contentType,
        angle: v.angle,
        caption: v.caption,
        hashtags: v.hashtags,
        callToAction: v.callToAction,
        bestTimeToPost: v.bestTimeToPost,
      });
      setSavedIndexes((prev) => [...prev, idx]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save content item.');
    } finally {
      setSavingIdx(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
          >
            AI Content Studio
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Generate tailored captions, promo posts, and WhatsApp messages for{' '}
            {businessProfile.businessName}.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/[0.05] border border-white/[0.08] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('generate')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'generate'
                ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                : 'text-[#9EB3A7] hover:text-white'
            }`}
          >
            Generator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'library'
                ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                : 'text-[#9EB3A7] hover:text-white'
            }`}
          >
            Saved Library ({savedItems.length})
          </button>
        </div>
      </div>

      {activeTab === 'library' ? (
        <div className="space-y-4">
          {savedItems.length === 0 ? (
            <div className="border border-white/[0.09] rounded-2xl p-12 text-center figma-surface-3d">
              <p className="text-base font-semibold text-white mb-1">No saved content yet</p>
              <p className="text-sm text-[#9EB3A7] mb-5">
                Generate posts in the Content Studio and click Save to build your reusable library.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('generate')}
                className="px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] figma-btn-lime-3d"
              >
                Open Content Generator
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {savedItems.map((item) => (
                <article
                  key={item.id}
                  className="border border-white/[0.09] rounded-2xl p-6 flex flex-col justify-between figma-surface-3d"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-[#7E978B] mb-2">
                      <span>
                        {item.platform} · {item.tone} · {item.contentType}
                      </span>
                      <span className="font-mono text-[#9EB3A7]">{item.bestTimeToPost}</span>
                    </div>
                    <h2 className="text-base font-bold text-white mb-3">
                      {item.productName}
                      {item.angle ? ` — ${item.angle}` : ''}
                    </h2>
                    <p className="text-sm text-[#DDEBE3] leading-relaxed whitespace-pre-line mb-4">
                      {item.caption}
                    </p>
                    {item.callToAction && (
                      <div className="text-xs text-white font-semibold mb-2">
                        CTA: <span className="font-normal text-[#9EB3A7]">{item.callToAction}</span>
                      </div>
                    )}
                    {Array.isArray(item.hashtags) && item.hashtags.length > 0 && (
                      <p className="text-xs text-[#C6E8A0] font-medium">
                        {item.hashtags.join(' ')}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopy(formatVariantForCopy(item), `lib-${item.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.11]"
                    >
                      {copiedKey === `lib-${item.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#C6E8A0]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Post
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#7E978B] hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Panel */}
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-5 border border-white/[0.09] rounded-2xl p-6 space-y-5 figma-surface-3d"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="cs-product" className="block text-sm font-semibold text-[#E6EFEA]">
                  Product or service
                </label>
                {onNavigateToProducts && (
                  <button
                    type="button"
                    onClick={onNavigateToProducts}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C6E8A0] hover:underline"
                  >
                    <Camera className="w-3 h-3" />
                    {products.length > 0 ? 'Manage photos' : 'Add photo'}
                  </button>
                )}
              </div>

              {activeCatalogProduct?.imageUrl && (
                <div className="mb-2.5 flex items-center gap-3 p-2.5 rounded-2xl bg-[#091712] border border-white/10">
                  <img
                    src={activeCatalogProduct.imageUrl}
                    alt={activeCatalogProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#145C45]/20"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {activeCatalogProduct.name}
                    </div>
                    <div className="text-[11px] text-[#9EB3A7] truncate">
                      {activeCatalogProduct.category}
                      {activeCatalogProduct.price ? ` · ${activeCatalogProduct.price}` : ''}
                    </div>
                  </div>
                </div>
              )}

              <input
                id="cs-product"
                type="text"
                required
                maxLength={160}
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  setSelectedCatalogProductId(null);
                }}
                placeholder="e.g., Iced Oat Honey Latte"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
              />

              {products.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {products.slice(0, 6).map((item) => {
                    const isSelected = activeCatalogProduct?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => pickCatalogProduct(item)}
                        className={`pl-1.5 pr-2.5 py-1 rounded-xl text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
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
                            className="w-5 h-5 rounded-md object-cover shrink-0"
                          />
                        ) : (
                          <ShoppingBag className="w-3.5 h-3.5 text-[#C6E8A0] shrink-0" />
                        )}
                        <span className="max-w-[120px] truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                productSuggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {productSuggestions.slice(0, 5).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setProductName(item)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          productName === item
                            ? 'bg-[#145C45]/60 border-[#C6E8A0]/50 text-[#C6E8A0]'
                            : 'bg-white/[0.04] border-white/10 text-[#9EB3A7] hover:text-white'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>

            <div>
              <label htmlFor="cs-desc" className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
                Describe the product or key detail
              </label>
              <textarea
                id="cs-desc"
                rows={3}
                maxLength={800}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                placeholder="Highlight ingredients, pricing, limited availability, or why local customers love it..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cs-audience"
                className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
              >
                Target audience
              </label>
              <input
                id="cs-audience"
                type="text"
                maxLength={200}
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., Weekend families & morning commuters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#E6EFEA] mb-2">Platform</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SOCIAL_PLATFORMS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      platform === p
                        ? 'bg-[#C6E8A0] text-[#0B1D16] border-[#C6E8A0]'
                        : 'bg-white/[0.04] text-[#DDEBE3] border-white/10 hover:border-[#C6E8A0]/40'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cs-tone"
                  className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                >
                  Tone
                </label>
                <select
                  id="cs-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as ContentTone)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                >
                  {CONTENT_TONES.map((t) => (
                    <option key={t} value={t} className="bg-[#0B1B15] text-white">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="cs-type"
                  className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                >
                  Content type
                </label>
                <select
                  id="cs-type"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                >
                  {CONTENT_TYPES.map((ct) => (
                    <option key={ct} value={ct} className="bg-[#0B1B15] text-white">
                      {ct}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 transition-all flex items-center justify-center gap-2 figma-btn-lime-3d"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Marketing Content
                </>
              )}
            </button>
          </form>

          {/* Right Output Panel */}
          <div className="lg:col-span-7 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#2B1215] border border-[#7F2A32] text-sm text-[#FCA5A5]"
              >
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="border border-white/[0.09] rounded-2xl p-6 animate-pulse space-y-3 figma-surface-3d"
                  >
                    <div className="h-3.5 w-44 bg-white/10 rounded" />
                    <div className="h-4 w-full bg-white/[0.06] rounded" />
                    <div className="h-4 w-11/12 bg-white/[0.06] rounded" />
                    <div className="h-4 w-2/3 bg-white/[0.06] rounded" />
                  </div>
                ))}
              </div>
            ) : variants.length === 0 ? (
              <div className="border border-white/[0.09] rounded-2xl p-10 text-center figma-surface-3d">
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl font-semibold text-white mb-1.5"
                >
                  Ready to draft your next post
                </h2>
                <p className="text-sm text-[#9EB3A7] max-w-md mx-auto">
                  Choose a product, platform, and tone on the left, then click{' '}
                  <span className="font-semibold text-[#C6E8A0]">Generate Marketing Content</span>{' '}
                  to get three ready-to-use options powered by Gemini AI.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#9EB3A7]">
                    Generated 3 options for {platform} · {tone} · {contentType}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleGenerate()}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6E8A0] hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate all
                  </button>
                </div>

                {variants.map((variant, idx) => {
                  const isEditing = editingIdx === idx;
                  const isSaved = savedIndexes.includes(idx);

                  return (
                    <article
                      key={idx}
                      className="border border-white/[0.09] rounded-2xl p-6 space-y-4 figma-surface-3d"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7E978B]">
                        <span className="font-semibold text-[#C6E8A0]">
                          Option 0{idx + 1} · {variant.angle}
                        </span>
                        <span className="font-mono text-[#9EB3A7]">
                          Best window: {variant.bestTimeToPost}
                        </span>
                      </div>

                      {isEditing ? (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-[#9EB3A7] mb-1">
                              Caption
                            </label>
                            <textarea
                              rows={4}
                              value={editDraft.caption}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, caption: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#9EB3A7] mb-1">
                              Call to action
                            </label>
                            <input
                              type="text"
                              value={editDraft.callToAction}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, callToAction: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#9EB3A7] mb-1">
                              Hashtags (space separated)
                            </label>
                            <input
                              type="text"
                              value={editDraft.hashtagsText}
                              onChange={(e) =>
                                setEditDraft((d) => ({ ...d, hashtagsText: e.target.value }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => applyEdit(idx)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold"
                            >
                              Apply Changes
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingIdx(null)}
                              className="px-3.5 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-[#9EB3A7] hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-[#F4F7F5] leading-relaxed whitespace-pre-line">
                            {variant.caption}
                          </p>
                          <div className="pt-3 border-t border-white/[0.08] space-y-2">
                            <div className="text-xs text-white">
                              <span className="font-semibold">Call to action: </span>
                              <span className="text-[#9EB3A7]">{variant.callToAction}</span>
                            </div>
                            {Array.isArray(variant.hashtags) && variant.hashtags.length > 0 && (
                              <p className="text-xs font-medium text-[#C6E8A0]">
                                {variant.hashtags.join(' ')}
                              </p>
                            )}
                          </div>
                        </>
                      )}

                      <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(formatVariantForCopy(variant), `var-${idx}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/80 transition-colors"
                          >
                            {copiedKey === `var-${idx}` ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>

                          {!isEditing && (
                            <button
                              type="button"
                              onClick={() => startEdit(idx)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.1]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleGenerate()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-xs font-semibold text-[#9EB3A7] hover:text-white"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Regenerate
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isSaved || savingIdx === idx}
                          onClick={() => handleSaveVariant(idx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/12 text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.12] disabled:opacity-60"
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
                              Save to Library
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
