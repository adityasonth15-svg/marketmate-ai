import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  CalendarRange,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PenTool,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  X,
} from 'lucide-react';
import type {
  AppPage,
  BusinessProfile,
  Campaign,
  ContentItem,
  Product,
  SavedOffer,
} from '../types';
import { BrandMark } from './BrandMark';
import { PullToRefreshShell } from './PullToRefreshShell';

interface WorkspaceLayoutProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  businessProfile: BusinessProfile;
  userEmail: string;
  userPhotoURL?: string | null;
  products: Product[];
  campaigns: Campaign[];
  contentItems: ContentItem[];
  savedOffers: SavedOffer[];
  onRefresh: () => Promise<void>;
  onSignOut: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppPage;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Photos', shortLabel: 'Products', icon: ShoppingBag },
  { id: 'studio', label: 'AI Content Studio', shortLabel: 'Studio', icon: PenTool },
  { id: 'campaigns', label: 'Campaign Planner', shortLabel: 'Campaigns', icon: CalendarRange },
  { id: 'insights', label: 'Customer Insights', shortLabel: 'Insights', icon: Users },
  { id: 'offers', label: 'Offers & Promotions', shortLabel: 'Offers', icon: Tag },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'assistant', label: 'AI Assistant', shortLabel: 'Ask AI', icon: MessageSquareText },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_TABS: AppPage[] = ['overview', 'products', 'studio', 'campaigns', 'assistant'];

export function WorkspaceLayout({
  activePage,
  onNavigate,
  businessProfile,
  userEmail,
  userPhotoURL,
  products,
  campaigns,
  contentItems,
  savedOffers,
  onRefresh,
  onSignOut,
  children,
}: WorkspaceLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const initials = (businessProfile.businessName || userEmail || 'M')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setDrawerOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const q = searchQuery.trim().toLowerCase();
  const matchedNav = NAV_ITEMS.filter((n) => !q || n.label.toLowerCase().includes(q));
  const matchedProducts = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
    : products.slice(0, 3);
  const matchedCampaigns = q
    ? campaigns.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.product.toLowerCase().includes(q) ||
          c.platform.toLowerCase().includes(q)
      )
    : campaigns.slice(0, 3);
  const matchedContent = q
    ? contentItems.filter(
        (i) =>
          i.productName.toLowerCase().includes(q) || i.caption.toLowerCase().includes(q)
      )
    : [];
  const matchedOffers = q
    ? savedOffers.filter(
        (o) => o.title.toLowerCase().includes(q) || o.product.toLowerCase().includes(q)
      )
    : [];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A1813] border-r border-white/[0.08]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="text-left focus-visible:outline-none"
        >
          <BrandMark size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#9EB3A7] hover:bg-white/[0.06] hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
        aria-label="Workspace navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'text-white font-semibold'
                  : 'text-[#9EB3A7] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-[#145C45] border border-[#C6E8A0]/30 figma-btn-3d"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`relative z-10 w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#C6E8A0]' : 'text-[#7E978B]'
                }`}
              />
              <span className="relative z-10 truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.08] space-y-3">
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className="w-full text-left px-2.5 py-2 rounded-2xl hover:bg-white/[0.05] transition-colors flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-full bg-[#145C45] border border-[#C6E8A0]/35 text-[#C6E8A0] text-xs font-bold flex items-center justify-center shrink-0 overflow-hidden">
            {userPhotoURL ? (
              <img
                src={userPhotoURL}
                alt={businessProfile.businessName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">
              {businessProfile.businessName}
            </div>
            <div className="text-[11px] text-[#7E978B] truncate">
              {businessProfile.category}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#9EB3A7] hover:bg-white/[0.05] hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#081410] text-[#F4F7F5] flex relative">
      {/* Subtle fixed ambient forest spotlight behind workspace */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 lg:left-64 h-[440px] bg-[radial-gradient(ellipse_at_top,rgba(26,108,78,0.22)_0%,transparent_70%)] z-0"
      />

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[3px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Atmospheric Translucent Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#081410]/85 backdrop-blur-xl border-b border-white/[0.08] px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Left: Menu (mobile) + Search Trigger */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl text-white hover:bg-white/[0.07] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className="min-h-[44px] min-w-[44px] sm:px-3.5 flex items-center justify-center gap-2 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-white transition-all"
            >
              <Search className="w-4 h-4 text-[#C6E8A0]" />
              <span className="hidden sm:inline text-xs font-medium text-[#9EB3A7] whitespace-nowrap">
                Search tools &amp; campaigns
              </span>
            </button>
          </div>

          {/* Center: Clean Stacked Location Header */}
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="min-w-0 text-center px-3 py-1 rounded-2xl hover:bg-white/[0.05] transition-colors"
          >
            <div className="text-[11px] font-medium text-[#7E978B] leading-tight">
              location:
            </div>
            <div className="text-sm font-bold text-white truncate max-w-[180px] sm:max-w-[280px] leading-snug">
              {businessProfile.location}
            </div>
          </button>

          {/* Right: Circular Profile Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Business profile settings"
              className="w-10 h-10 rounded-full bg-[#145C45] border border-[#C6E8A0]/35 text-[#C6E8A0] text-xs font-bold flex items-center justify-center overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.45)] hover:scale-105 transition-transform"
            >
              {userPhotoURL ? (
                <img
                  src={userPhotoURL}
                  alt={businessProfile.businessName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </button>
          </div>
        </header>

        {/* Elastic Pull-to-Refresh Main Surface */}
        <PullToRefreshShell
          onRefresh={onRefresh}
          className="flex-1 w-full pb-24 lg:pb-10"
        >
          <main className="px-4 sm:px-8 pt-3 pb-6 max-w-[1280px] w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </PullToRefreshShell>
      </div>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A1813]/95 backdrop-blur-xl border-t border-white/[0.08] px-2 h-16 grid grid-cols-5 items-center"
      >
        {MOBILE_BOTTOM_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const isActive = activePage === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => onNavigate(tabId)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                isActive ? 'text-[#C6E8A0]' : 'text-[#7E978B]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Instant Workspace Search Sheet */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[4px] flex items-start justify-center p-4 pt-16"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#0E2019] rounded-[24px] shadow-2xl border border-white/15 overflow-hidden"
            >
              <div className="p-4 border-b border-white/[0.08] flex items-center gap-3">
                <Search className="w-4 h-4 text-[#C6E8A0] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, campaigns, saved posts, or tools..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-[#7E978B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 rounded-xl text-[#9EB3A7] hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
                <div>
                  <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#7E978B]">
                    Workspace Pages
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {matchedNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#E6EFEA] hover:bg-[#145C45]/45 hover:text-[#C6E8A0] transition-colors"
                        >
                          <Icon className="w-4 h-4 text-[#C6E8A0] shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {matchedProducts.length > 0 && (
                  <div>
                    <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#7E978B]">
                      Products
                    </div>
                    <div className="space-y-1">
                      {matchedProducts.slice(0, 4).map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => handleSelect('products')}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left hover:bg-white/[0.06]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {prod.imageUrl ? (
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                referrerPolicy="no-referrer"
                                className="w-7 h-7 rounded-lg object-cover shrink-0 bg-[#145C45]/30"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-lg bg-[#145C45]/40 text-[#C6E8A0] flex items-center justify-center shrink-0">
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <span className="text-xs font-semibold text-white truncate">
                              {prod.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-[#C6E8A0] shrink-0">
                            {prod.price || prod.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchedCampaigns.length > 0 && (
                  <div>
                    <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#7E978B]">
                      Campaigns
                    </div>
                    <div className="space-y-1">
                      {matchedCampaigns.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelect('campaigns')}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-white/[0.06]"
                        >
                          <span className="text-xs font-semibold text-white truncate">
                            {c.name}
                          </span>
                          <span className="text-[11px] text-[#9EB3A7] shrink-0">
                            {c.platform} · {c.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchedContent.length > 0 && (
                  <div>
                    <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#7E978B]">
                      Saved Content
                    </div>
                    <div className="space-y-1">
                      {matchedContent.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect('studio')}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-white/[0.06]"
                        >
                          <span className="text-xs font-semibold text-white truncate">
                            {item.productName}
                          </span>
                          <span className="text-[11px] text-[#9EB3A7] shrink-0">
                            {item.platform}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchedOffers.length > 0 && (
                  <div>
                    <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[#7E978B]">
                      Saved Offers
                    </div>
                    <div className="space-y-1">
                      {matchedOffers.slice(0, 4).map((offer) => (
                        <button
                          key={offer.id}
                          type="button"
                          onClick={() => handleSelect('offers')}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-white/[0.06]"
                        >
                          <span className="text-xs font-semibold text-white truncate">
                            {offer.title}
                          </span>
                          <span className="text-[11px] font-mono text-[#C6E8A0] shrink-0">
                            {offer.suggestedDiscount}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
