import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  Camera,
  Heart,
  MessageSquareText,
  PenTool,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_ANALYTICS_BY_RANGE } from '../data/demoData';
import type {
  AppPage,
  BusinessProfile,
  Campaign,
  ContentItem,
  Product,
  SavedOffer,
} from '../types';
import {
  FeaturedDarkBannerArt,
  TactileCardVisual,
  type TactileCardArtType,
} from './TactileVisuals';
import { TiltCard3D } from './Figma3D';

interface OverviewPageProps {
  businessProfile: BusinessProfile;
  products: Product[];
  campaigns: Campaign[];
  contentItems: ContentItem[];
  savedOffers: SavedOffer[];
  onNavigate: (page: AppPage) => void;
  onToggleProductFeatured: (product: Product) => Promise<void>;
  onPromoteProduct: (product: Product, target: 'studio' | 'offers') => void;
  onSeedSampleCampaigns: () => Promise<void>;
}

type FilterCategory = 'all' | 'products' | 'content' | 'campaigns' | 'offers' | 'insights';

const CATEGORY_CHIPS: Array<{
  id: FilterCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'all', label: 'Popular', icon: Sparkles },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'content', label: 'Content', icon: PenTool },
  { id: 'campaigns', label: 'Campaigns', icon: CalendarRange },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'insights', label: 'Insights', icon: Users },
];

const FAVORITES_STORAGE_KEY = 'marketmate_pinned_cards_v1';

function loadPinnedIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return ['card-ig', 'card-offers'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ['card-ig'];
  }
}

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function OverviewPage({
  businessProfile,
  products,
  campaigns,
  contentItems,
  savedOffers,
  onNavigate,
  onToggleProductFeatured,
  onPromoteProduct,
  onSeedSampleCampaigns,
}: OverviewPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>(loadPinnedIds);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [seeding, setSeeding] = useState(false);

  const demo30 = DEMO_ANALYTICS_BY_RANGE['30d'];
  const activeCampaignCount = campaigns.filter((c) => c.status === 'Active').length;

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedSampleCampaigns();
    } finally {
      setSeeding(false);
    }
  };

  const firstProduct =
    businessProfile.productsServices.split(',')[0]?.trim().slice(0, 28) || 'Featured Offer';

  const tactileCards: Array<{
    id: string;
    category: Exclude<FilterCategory, 'all' | 'products'>;
    title: string;
    subtitle: string;
    metricLeft: string;
    ratingRight: string;
    art: TactileCardArtType;
    targetPage: AppPage;
  }> = [
    {
      id: 'card-ig',
      category: 'content',
      title: 'Instagram Studio',
      subtitle: firstProduct,
      metricLeft: `${contentItems.length} saved`,
      ratingRight: '7.5%',
      art: 'instagram',
      targetPage: 'studio',
    },
    {
      id: 'card-wa',
      category: 'content',
      title: 'WhatsApp Broadcast',
      subtitle: 'VIP local regulars',
      metricLeft: '10.0% eng.',
      ratingRight: '4.9',
      art: 'whatsapp',
      targetPage: 'studio',
    },
    {
      id: 'card-camp',
      category: 'campaigns',
      title: campaigns[0]?.name || 'Weekend Campaign',
      subtitle: campaigns[0]?.platform || 'Multi-Channel',
      metricLeft: campaigns[0] ? `$ ${campaigns[0].budget.toFixed(0)}` : `${activeCampaignCount} active`,
      ratingRight: '4.8',
      art: 'campaign',
      targetPage: 'campaigns',
    },
    {
      id: 'card-offers',
      category: 'offers',
      title: 'Promo & BOGO Pack',
      subtitle: `${savedOffers.length} saved offers`,
      metricLeft: '6 ideas',
      ratingRight: '4.9',
      art: 'offers',
      targetPage: 'offers',
    },
    {
      id: 'card-insights',
      category: 'insights',
      title: 'Customer Segments',
      subtitle: '5 local personas',
      metricLeft: businessProfile.category,
      ratingRight: '4.7',
      art: 'insights',
      targetPage: 'insights',
    },
    {
      id: 'card-analytics',
      category: 'insights',
      title: 'Channel Analytics',
      subtitle: 'Demo 30d report',
      metricLeft: `${(demo30.kpis.impressions / 1000).toFixed(1)}k reach`,
      ratingRight: `${demo30.kpis.engagementRate}%`,
      art: 'analytics',
      targetPage: 'analytics',
    },
    {
      id: 'card-assistant',
      category: 'campaigns',
      title: 'AI Growth Advisor',
      subtitle: 'Contextual chat',
      metricLeft: 'Live AI',
      ratingRight: '5.0',
      art: 'assistant',
      targetPage: 'assistant',
    },
    {
      id: 'card-fb',
      category: 'offers',
      title: 'Local Ad Copy',
      subtitle: 'Facebook & LinkedIn',
      metricLeft: '3 variants',
      ratingRight: '4.6',
      art: 'facebook',
      targetPage: 'studio',
    },
  ];

  const visibleCards =
    selectedCategory === 'all'
      ? tactileCards
      : selectedCategory === 'products'
        ? []
        : tactileCards.filter((card) => card.category === selectedCategory);

  const visibleProducts =
    selectedCategory === 'products'
      ? products
      : selectedCategory === 'all'
        ? [...products]
            .sort((a, b) => Number(b.featured) - Number(a.featured))
            .slice(0, 4)
        : [];

  return (
    <div className="space-y-7">
      {/* Greeting + Editorial Title */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C6E8A0]">
            {getGreetingPrefix()}, {businessProfile.businessName}
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mt-0.5 leading-tight"
          >
            Popular Marketing
          </h1>
        </div>
        <div className="flex items-center gap-3 pb-1">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/12 text-xs font-semibold text-[#C6E8A0] hover:bg-white/[0.1] hover:border-[#C6E8A0]/40 transition-colors whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            {products.length > 0 ? `Products (${products.length})` : 'Add Product Photo'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('campaigns')}
            className="text-xs font-semibold text-[#9EB3A7] hover:text-[#C6E8A0] transition-colors whitespace-nowrap"
          >
            view all
          </button>
        </div>
      </div>

      {/* Horizontal Tactile Category Switcher */}
      <div
        className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1"
        role="tablist"
        aria-label="Filter marketing tools"
      >
        {CATEGORY_CHIPS.map((chip) => {
          const Icon = chip.icon;
          const active = selectedCategory === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(chip.id)}
              className={`relative min-h-[44px] px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-white'
                  : 'bg-white/[0.04] text-[#DDEBE3] border border-white/[0.09] hover:border-[#C6E8A0]/35 hover:bg-white/[0.08]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="overviewCatPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-[#145C45] border border-[#C6E8A0]/35 figma-btn-3d"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`relative z-10 w-4 h-4 ${
                  active ? 'text-[#C6E8A0]' : 'text-[#8EC9A8]'
                }`}
              />
              <span className="relative z-10">{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Featured Dark 3D Spotlight Banner */}
      <TiltCard3D
        maxTilt={3.5}
        glareOpacity={0.14}
        lift={-3}
        role="button"
        tabIndex={0}
        onClick={() => onNavigate('offers')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNavigate('offers');
          }
        }}
        className="w-full text-left rounded-[26px] bg-gradient-to-r from-[#0E241C] via-[#133628] to-[#17553E] border border-white/[0.12] text-white px-5 sm:px-8 py-5 sm:py-6 flex items-center justify-between gap-4 sm:gap-8 shadow-[0_24px_52px_-12px_rgba(0,0,0,0.6)] cursor-pointer"
      >
        <div className="flex items-center gap-4 sm:gap-7 min-w-0">
          <div className="animate-float-slow">
            <FeaturedDarkBannerArt />
          </div>
          <div className="min-w-0">
            <div
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white"
            >
              Promo Boost 50%
            </div>
            <p className="text-xs sm:text-sm text-[#CDE0D5] mt-1 max-w-md leading-relaxed">
              Generate 6 margin-safe offers &amp; weekend discount messages for{' '}
              {businessProfile.businessName}.
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6E8A0] mt-2.5">
              create offers now
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end shrink-0 text-right">
          <span className="text-xs text-[#9BB4A5]">Active Campaigns</span>
          <span className="text-3xl font-extrabold font-mono tabular-nums text-[#C6E8A0] mt-0.5">
            {activeCampaignCount}
          </span>
        </div>
      </TiltCard3D>

      {/* Tactile 2-Column (Mobile) / 4-Column (Desktop) Card Grid */}
      <section aria-label="Marketing toolkit and product photos">
        {selectedCategory === 'products' && visibleProducts.length === 0 ? (
          <div className="rounded-[24px] p-8 border border-white/[0.09] figma-surface-3d text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] mx-auto flex items-center justify-center mb-3">
              <Camera className="w-5 h-5" />
            </div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-semibold text-white"
            >
              No product photos yet
            </h2>
            <p className="text-xs text-[#9EB3A7] max-w-sm mx-auto mt-1 mb-4">
              Upload photos of your products from your phone or computer to showcase them right here
              and auto-fill AI posts &amp; offers.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="min-h-[44px] px-4 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] inline-flex items-center gap-1.5 figma-btn-lime-3d"
            >
              <Plus className="w-4 h-4" />
              Add Product Photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {visibleProducts.map((product) => {
              const hasValidImage = Boolean(product.imageUrl) && !brokenImages[product.id];
              return (
                <TiltCard3D
                  key={`prod-${product.id}`}
                  maxTilt={7}
                  lift={-5}
                  glareOpacity={0.14}
                  role="button"
                  tabIndex={0}
                  onClick={() => onPromoteProduct(product, 'studio')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPromoteProduct(product, 'studio');
                    }
                  }}
                  className="group h-full rounded-[24px] p-4 sm:p-5 border border-white/[0.09] hover:border-[#C6E8A0]/30 figma-surface-3d flex flex-col justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void onToggleProductFeatured(product);
                        }}
                        aria-label={
                          product.featured
                            ? `Unfavorite ${product.name}`
                            : `Favorite ${product.name}`
                        }
                        className="w-9 h-9 -ml-1.5 -mt-1.5 rounded-full flex items-center justify-center hover:bg-white/[0.07] transition-colors"
                      >
                        <Heart
                          className={`w-4 h-4 transition-transform ${
                            product.featured
                              ? 'fill-[#F06464] text-[#F06464] scale-110'
                              : 'text-[#7E978B] hover:text-white'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('products');
                        }}
                        className="text-[11px] font-semibold text-[#9EB3A7] hover:text-[#C6E8A0]"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="my-1 aspect-[4/3] rounded-2xl bg-[#091712] border border-white/[0.06] overflow-hidden">
                      {hasValidImage ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <TactileCardVisual type="offers" />
                        </div>
                      )}
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-white truncate mt-2.5">
                      {product.name}
                    </h2>
                    <p className="text-[11px] text-[#7E978B] truncate mt-0.5">
                      {product.category}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/[0.08]">
                    <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-white truncate">
                      {product.price || 'Promote'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6E8A0] shrink-0">
                      <Sparkles className="w-3 h-3" />
                      Post
                    </span>
                  </div>
                </TiltCard3D>
              );
            })}

            {visibleCards.map((card) => {
              const isPinned = pinnedIds.includes(card.id);
              return (
                <TiltCard3D
                  key={card.id}
                  maxTilt={7}
                  lift={-5}
                  glareOpacity={0.14}
                  role="button"
                  tabIndex={0}
                  onClick={() => onNavigate(card.targetPage)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate(card.targetPage);
                    }
                  }}
                  className="group h-full rounded-[24px] p-4 sm:p-5 border border-white/[0.09] hover:border-[#C6E8A0]/30 figma-surface-3d flex flex-col justify-between cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <button
                        type="button"
                        onClick={(e) => togglePin(card.id, e)}
                        aria-label={isPinned ? `Unfavorite ${card.title}` : `Favorite ${card.title}`}
                        className="w-9 h-9 -ml-1.5 -mt-1.5 rounded-full flex items-center justify-center hover:bg-white/[0.07] transition-colors"
                      >
                        <Heart
                          className={`w-4 h-4 transition-transform ${
                            isPinned
                              ? 'fill-[#F06464] text-[#F06464] scale-110'
                              : 'text-[#7E978B] hover:text-white'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="my-1">
                      <TactileCardVisual type={card.art} />
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-white truncate mt-2">
                      {card.title}
                    </h2>
                    <p className="text-[11px] text-[#7E978B] truncate mt-0.5">{card.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-white/[0.08]">
                    <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#E6EFEA] truncate">
                      {card.metricLeft}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono tabular-nums text-[#C6E8A0] shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#F2A93B] text-[#F2A93B]" />
                      {card.ratingRight}
                    </span>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        )}
      </section>

      {/* Compact Performance KPIs + Chart + Active Campaigns Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
        {/* Simulated Performance Trend Card */}
        <section className="lg:col-span-7 rounded-[24px] border border-white/[0.09] figma-surface-3d p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xl font-semibold text-white"
              >
                Campaign Performance
              </h2>
              <p className="text-xs text-[#9EB3A7] mt-0.5">
                {demo30.kpis.impressions.toLocaleString()} reach · {demo30.kpis.engagementRate}%
                engagement · {demo30.kpis.conversions} est. conversions (Demo)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C6E8A0] hover:underline whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Full analytics
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={demo30.weeklyPerformance}
                margin={{ top: 6, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="mmTactileReachDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C6E8A0" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#145C45" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fill: '#9EB3A7', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#9EB3A7', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1F18',
                    borderColor: 'rgba(255,255,255,0.14)',
                    borderRadius: '14px',
                    fontSize: '12px',
                    color: '#F4F7F5',
                  }}
                  itemStyle={{ color: '#C6E8A0' }}
                  labelStyle={{ color: '#9EB3A7', marginBottom: '4px' }}
                />
                <Area
                  type="monotone"
                  dataKey="impressions"
                  name="Impressions (Demo)"
                  stroke="#C6E8A0"
                  strokeWidth={2.5}
                  fill="url(#mmTactileReachDark)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Recent Campaigns Card */}
        <section className="lg:col-span-5 rounded-[24px] border border-white/[0.09] figma-surface-3d p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xl font-semibold text-white"
                >
                  Your Campaigns
                </h2>
                <p className="text-xs text-[#9EB3A7] mt-0.5">
                  {activeCampaignCount} active · {campaigns.length} saved
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('campaigns')}
                className="text-xs font-semibold text-[#C6E8A0] hover:underline"
              >
                Manage
              </button>
            </div>

            {campaigns.length === 0 ? (
              <div className="py-7 text-center border-t border-white/[0.08]">
                <p className="text-sm font-bold text-white mb-1">No campaigns yet</p>
                <p className="text-xs text-[#9EB3A7] mb-4">
                  Create your first promotion or load 3 tailored starter campaigns.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('campaigns')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold figma-btn-lime-3d"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New Campaign
                  </button>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/12 text-[#E6EFEA] text-xs font-semibold hover:bg-white/[0.1] disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C6E8A0]" />
                    {seeding ? 'Loading...' : 'Load 3 Samples'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
                {campaigns.slice(0, 4).map((camp) => (
                  <button
                    key={camp.id}
                    type="button"
                    onClick={() => onNavigate('campaigns')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:opacity-85 transition-opacity"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{camp.name}</div>
                      <div className="text-[11px] text-[#7E978B] truncate">
                        {camp.platform} · {camp.product}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold font-mono tabular-nums text-white">
                        ${camp.budget.toLocaleString()}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          camp.status === 'Active'
                            ? 'text-[#C6E8A0]'
                            : camp.status === 'Completed'
                              ? 'text-[#7E978B]'
                              : 'text-[#F2C18D]'
                        }`}
                      >
                        {camp.status}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="mt-5 w-full py-3 px-4 rounded-2xl bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-bold hover:bg-[#145C45]/80 transition-colors flex items-center justify-center gap-2"
          >
            <MessageSquareText className="w-4 h-4" />
            Ask AI Assistant for this week&apos;s plan
          </button>
        </section>
      </div>
    </div>
  );
}
