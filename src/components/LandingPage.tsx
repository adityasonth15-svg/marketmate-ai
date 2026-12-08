import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  Check,
  PenTool,
  Tag,
  Users,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { EditorialHeroShowcase } from './EditorialHeroShowcase';
import { ScrollReveal3D, TiltCard3D } from './Figma3D';
import { FeaturedDarkBannerArt, TactileCardVisual } from './TactileVisuals';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

const BUSINESS_CATEGORIES_PREVIEW = [
  {
    name: 'Café & Bakery',
    audience: 'Morning commuters, remote workers & weekend locals',
    sampleIdea:
      'Rainy-day cardamom latte + croissant pairing posted at 7:45 AM on Instagram Stories.',
  },
  {
    name: 'Restaurant',
    audience: 'Neighborhood families & Friday evening diners',
    sampleIdea:
      'Thursday WhatsApp broadcast for weekend Chef’s Table reservations with early-seating dessert.',
  },
  {
    name: 'Clothing Store',
    audience: 'Local shoppers seeking seasonal wardrobe updates',
    sampleIdea:
      'Three-outfit styling carousel for new linen arrivals paired with a weekend bundle offer.',
  },
  {
    name: 'Beauty & Salon',
    audience: 'Working professionals & bridal or event clients',
    sampleIdea:
      'Midweek Tuesday–Wednesday refresh offer to keep styling chairs booked during quieter hours.',
  },
  {
    name: 'Grocery & Gourmet',
    audience: 'Weekly household shoppers & health-conscious cooks',
    sampleIdea:
      'Friday fresh-harvest basket alert with quick dinner recipe ideas for local families.',
  },
  {
    name: 'Electronics Shop',
    audience: 'Students, remote workers & gift buyers',
    sampleIdea:
      'Back-to-campus accessory bundle campaign with clear trade-in pricing on Facebook & Instagram.',
  },
  {
    name: 'Home Business',
    audience: 'Community regulars & custom gift buyers',
    sampleIdea: 'Behind-the-scenes founder story + pre-order deadline reminder on WhatsApp.',
  },
  {
    name: 'Local Services',
    audience: 'Homeowners & busy neighborhood households',
    sampleIdea:
      'Seasonal maintenance checklist post with a one-tap WhatsApp booking call to action.',
  },
];

export function LandingPage({ onGetStarted, onSignIn }: LandingPageProps) {
  const [selectedBusinessIdx, setSelectedBusinessIdx] = useState(0);

  const selectedBusiness = BUSINESS_CATEGORIES_PREVIEW[selectedBusinessIdx];

  return (
    <div id="top" className="min-h-screen bg-[#081410] text-[#F4F7F5]">
      {/* Full-Viewport Dark Atmospheric 3D Editorial Hero Showcase */}
      <EditorialHeroShowcase onGetStarted={onGetStarted} onSignIn={onSignIn} />

      <main className="relative overflow-hidden">
        {/* Ambient Studio Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(20,92,69,0.28)_0%,transparent_70%)]"
        />

        {/* Key Benefits Strip */}
        <section className="relative border-y border-white/[0.08] bg-[#0B1B15]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#C6E8A0] mb-2">
                  Under 2 min
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Publish-ready posts without blank-page stress
                </h2>
                <p className="text-sm text-[#9EB3A7] leading-relaxed">
                  Turn a single product note or photo into tailored Instagram captions, Facebook
                  updates, and WhatsApp broadcasts grounded in your shop&apos;s voice.
                </p>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#C6E8A0] mb-2">
                  Zero agency fees
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Structured campaign plans built for small budgets
                </h2>
                <p className="text-sm text-[#9EB3A7] leading-relaxed">
                  Get a weekly posting calendar, audience focus, and sensible budget split designed
                  for $50–$500 local promotions instead of enterprise ad spend.
                </p>
              </div>
              <div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#C6E8A0] mb-2">
                  Plain language
                </div>
                <h2 className="text-base font-bold text-white mb-2">
                  Clear customer insights and next-step advice
                </h2>
                <p className="text-sm text-[#9EB3A7] leading-relaxed">
                  No confusing ad-manager jargon. See which customer groups matter most and what
                  promotional offer fits each quieter day of the week.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works (3 Steps) */}
        <section id="how-it-works" className="relative max-w-7xl mx-auto px-5 sm:px-8 py-22 figma-dot-canvas">
          <ScrollReveal3D className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6E8A0] mb-3">
              How it works
            </p>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.08]"
            >
              From business profile to active campaign in three steps.
            </h2>
          </ScrollReveal3D>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01.',
                title: 'Describe your business once',
                body: 'Add your shop name, category, neighborhood, core products, and preferred channels during quick onboarding. MarketMate remembers this context everywhere.',
              },
              {
                step: '02.',
                title: 'Generate content, campaigns & offers',
                body: 'Draft social posts in the AI Content Studio, upload product photos, create seasonal discount messages, and build complete campaign schedules tailored to your budget.',
              },
              {
                step: '03.',
                title: 'Review performance & refine weekly',
                body: 'Track active campaigns, compare channel performance, and ask the AI Marketing Assistant for plain-English adjustments anytime.',
              },
            ].map((item, idx) => (
              <ScrollReveal3D key={item.step} delay={idx * 0.08} className="h-full">
                <TiltCard3D
                  maxTilt={6}
                  glareOpacity={0.14}
                  className="h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[24px] p-7 figma-surface-3d transition-colors"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/30 text-[#C6E8A0] font-mono text-sm font-bold flex items-center justify-center mb-5 figma-icon-3d">
                    {item.step}
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-semibold text-white mb-2.5"
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#9EB3A7] leading-relaxed">{item.body}</p>
                </TiltCard3D>
              </ScrollReveal3D>
            ))}
          </div>
        </section>

        {/* Features Overview — Dark Editorial 3D Bento Grid */}
        <section id="features" className="relative bg-[#0B1B15] border-y border-white/[0.08] py-22">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <ScrollReveal3D className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6E8A0] mb-3">
                Platform features
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.08]"
              >
                Everything a small business needs to market consistently.
              </h2>
            </ScrollReveal3D>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
              <ScrollReveal3D className="md:col-span-4 h-full">
                <TiltCard3D
                  maxTilt={5}
                  glareOpacity={0.14}
                  className="group h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[26px] p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 figma-surface-3d transition-colors"
                >
                  <div className="min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-[#145C45] border border-[#C6E8A0]/30 text-[#C6E8A0] flex items-center justify-center mb-5 figma-icon-3d">
                      <PenTool className="w-5 h-5" />
                    </div>
                    <h3
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="text-2xl sm:text-3xl font-semibold text-white mb-2"
                    >
                      AI Content Studio
                    </h3>
                    <p className="text-sm text-[#9EB3A7] leading-relaxed max-w-md mb-5">
                      Generate Instagram captions, Facebook promotional posts, product descriptions,
                      ad copy, and WhatsApp broadcasts in seconds. Edit inline, copy with one click,
                      and save favorites to your content library.
                    </p>
                    <div className="text-xs text-[#C6E8A0]/85 flex flex-wrap gap-x-4 gap-y-1 font-medium">
                      <span>Instagram</span>
                      <span aria-hidden="true">·</span>
                      <span>Facebook</span>
                      <span aria-hidden="true">·</span>
                      <span>WhatsApp</span>
                      <span aria-hidden="true">·</span>
                      <span>LinkedIn</span>
                    </div>
                  </div>
                  <div className="shrink-0 sm:w-40 flex items-center justify-center">
                    <TactileCardVisual type="instagram" />
                  </div>
                </TiltCard3D>
              </ScrollReveal3D>

              <ScrollReveal3D delay={0.07} className="md:col-span-2 h-full">
                <TiltCard3D
                  maxTilt={6}
                  glareOpacity={0.14}
                  className="group h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[26px] p-7 figma-surface-3d transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center figma-icon-3d">
                      <CalendarRange className="w-5 h-5" />
                    </div>
                    <div className="w-20 -mr-2 -mt-2 scale-75 origin-top-right">
                      <TactileCardVisual type="campaign" />
                    </div>
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-semibold text-white mb-2"
                  >
                    Campaign Planner
                  </h3>
                  <p className="text-sm text-[#9EB3A7] leading-relaxed">
                    Plan seasonal launches with AI-generated strategy, content ideas, posting
                    schedules, and budget allocations.
                  </p>
                </TiltCard3D>
              </ScrollReveal3D>

              <ScrollReveal3D delay={0.05} className="md:col-span-2 h-full">
                <TiltCard3D
                  maxTilt={6}
                  glareOpacity={0.14}
                  className="group h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[26px] p-7 figma-surface-3d transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center figma-icon-3d">
                      <Tag className="w-5 h-5" />
                    </div>
                    <div className="w-20 -mr-2 -mt-2 scale-75 origin-top-right">
                      <TactileCardVisual type="offers" />
                    </div>
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-semibold text-white mb-2"
                  >
                    Offers &amp; Promotions
                  </h3>
                  <p className="text-sm text-[#9EB3A7] leading-relaxed">
                    Create margin-smart percentage discounts, BOGO deals, festival specials,
                    bundles, and student offers complete with ready-to-send promo messages.
                  </p>
                </TiltCard3D>
              </ScrollReveal3D>

              <ScrollReveal3D delay={0.1} className="md:col-span-2 h-full">
                <TiltCard3D
                  maxTilt={6}
                  glareOpacity={0.14}
                  className="group h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[26px] p-7 figma-surface-3d transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center figma-icon-3d">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="w-20 -mr-2 -mt-2 scale-75 origin-top-right">
                      <TactileCardVisual type="insights" />
                    </div>
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-semibold text-white mb-2"
                  >
                    Customer Insights
                  </h3>
                  <p className="text-sm text-[#9EB3A7] leading-relaxed">
                    Understand five key local customer groups — from students to families and
                    premium buyers — with platform recommendations and messaging angles.
                  </p>
                </TiltCard3D>
              </ScrollReveal3D>

              <ScrollReveal3D delay={0.15} className="md:col-span-2 h-full">
                <TiltCard3D
                  maxTilt={6}
                  glareOpacity={0.14}
                  className="group h-full border border-white/[0.09] hover:border-[#C6E8A0]/30 rounded-[26px] p-7 figma-surface-3d transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#145C45]/50 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center figma-icon-3d">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div className="w-20 -mr-2 -mt-2 scale-75 origin-top-right">
                      <TactileCardVisual type="analytics" />
                    </div>
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-2xl font-semibold text-white mb-2"
                  >
                    Analytics &amp; AI Assistant
                  </h3>
                  <p className="text-sm text-[#9EB3A7] leading-relaxed">
                    Review channel comparisons and ask your contextual AI Marketing Assistant for
                    practical improvements based on your business profile.
                  </p>
                </TiltCard3D>
              </ScrollReveal3D>
            </div>
          </div>
        </section>

        {/* For Businesses Interactive Category Showcase */}
        <section id="for-businesses" className="relative max-w-7xl mx-auto px-5 sm:px-8 py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6E8A0] mb-3">
                Built for local commerce
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-4xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.08] mb-4"
              >
                Tailored to the way real small businesses sell.
              </h2>
              <p className="text-sm sm:text-base text-[#9EB3A7] leading-relaxed mb-6">
                Select a business type to see how MarketMate AI adapts its audience targeting and
                weekly campaign suggestions.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {BUSINESS_CATEGORIES_PREVIEW.map((cat, idx) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedBusinessIdx(idx)}
                    className={`text-left px-4 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                      selectedBusinessIdx === idx
                        ? 'bg-[#C6E8A0] text-[#0B1D16] border-[#C6E8A0] shadow-[0_8px_22px_rgba(198,232,160,0.22)]'
                        : 'bg-white/[0.04] text-[#DDEBE3] border-white/[0.09] hover:border-[#C6E8A0]/40 hover:bg-white/[0.07]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <TiltCard3D
                maxTilt={4}
                glareOpacity={0.12}
                className="border border-white/[0.09] rounded-[26px] p-8 figma-surface-3d"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedBusiness.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C6E8A0] mb-1.5">
                      Example Playbook
                    </div>
                    <h3
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="text-3xl font-semibold text-white mb-6"
                    >
                      {selectedBusiness.name}
                    </h3>

                    <div className="space-y-6">
                      <div className="pb-6 border-b border-white/[0.08]">
                        <div className="text-xs font-semibold text-[#859C90] mb-1.5">
                          Primary Local Audience
                        </div>
                        <p className="text-base text-[#F4F7F5]">{selectedBusiness.audience}</p>
                      </div>

                      <div className="pb-6 border-b border-white/[0.08]">
                        <div className="text-xs font-semibold text-[#859C90] mb-1.5">
                          Suggested Weekly Action
                        </div>
                        <p className="text-base text-[#F4F7F5] leading-relaxed">
                          {selectedBusiness.sampleIdea}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-[#9EB3A7]">
                          <Check className="w-4 h-4 text-[#C6E8A0]" />
                          <span>
                            Customized automatically after your 2-minute business profile setup
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={onGetStarted}
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C6E8A0] hover:text-white transition-colors whitespace-nowrap"
                        >
                          Build your playbook
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </TiltCard3D>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-22">
          <ScrollReveal3D>
            <TiltCard3D
              maxTilt={3.5}
              glareOpacity={0.14}
              className="bg-gradient-to-r from-[#0E241C] via-[#123528] to-[#145C45] border border-white/[0.12] rounded-[28px] p-10 sm:p-14 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 shadow-[0_28px_64px_-12px_rgba(0,0,0,0.65)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 max-w-2xl">
                <div className="hidden sm:block shrink-0 animate-float-slow">
                  <FeaturedDarkBannerArt />
                </div>
                <div>
                  <h2
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.06] mb-3"
                  >
                    Ready to spend less time guessing and more time growing?
                  </h2>
                  <p className="text-[#CDE0D5] text-sm sm:text-base leading-relaxed">
                    Set up your business profile in two minutes and start generating content,
                    campaigns, and customer offers with MarketMate AI.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] whitespace-nowrap figma-btn-lime-3d"
                >
                  Start Growing Free
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </TiltCard3D>
          </ScrollReveal3D>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/[0.08] bg-[#06100D]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandMark size="sm" />
            <p className="text-xs text-[#7E978B] mt-2">
              Smarter Marketing. Simpler Growth. Built for independent small businesses.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#9EB3A7]">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#for-businesses" className="hover:text-white transition-colors">
              For Businesses
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-white transition-colors"
            >
              Sign In
            </button>
            <span className="text-[#6F887C]">© {new Date().getFullYear()} MarketMate AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
