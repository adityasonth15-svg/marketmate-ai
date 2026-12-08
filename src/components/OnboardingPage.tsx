import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  MARKETING_GOALS,
  SOCIAL_PLATFORMS,
  type BusinessCategory,
  type BusinessProfile,
  type SocialPlatform,
} from '../types';
import { saveBusinessProfile } from '../lib/firebase';
import { BrandMark } from './BrandMark';

interface OnboardingPageProps {
  uid: string;
  userEmail: string;
  onComplete: (profile: BusinessProfile) => void;
  onSignOut: () => void;
}

export function OnboardingPage({
  uid,
  userEmail,
  onComplete,
  onSignOut,
}: OnboardingPageProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('Café');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [productsServices, setProductsServices] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [marketingGoals, setMarketingGoals] = useState<string[]>([
    'Increase local foot traffic',
    'Grow Instagram & social following',
  ]);
  const [preferredPlatforms, setPreferredPlatforms] = useState<SocialPlatform[]>([
    'Instagram',
    'WhatsApp',
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleGoal = (goal: string) => {
    setMarketingGoals((prev) =>
      prev.includes(goal)
        ? prev.filter((g) => g !== goal)
        : prev.length < 8
          ? [...prev, goal]
          : prev
    );
  };

  const togglePlatform = (platform: SocialPlatform) => {
    setPreferredPlatforms((prev) =>
      prev.includes(platform)
        ? prev.length > 1
          ? prev.filter((p) => p !== platform)
          : prev
        : [...prev, platform]
    );
  };

  const fillSampleBusiness = () => {
    setBusinessName('Cedar & Crumb Bakehouse');
    setCategory('Café');
    setLocation('Austin, TX — South Congress');
    setDescription(
      'Neighborhood artisan bakery and specialty coffee bar serving small-batch sourdough, cardamom buns, and seasonal cold brews.'
    );
    setProductsServices(
      'Country sourdough loaves, Cardamom morning buns, Iced oat honey latte, Weekend pastry boxes, Custom celebration cakes'
    );
    setTargetAudience(
      'Local working professionals, weekend families, and neighborhood coffee regulars'
    );
    setMarketingGoals([
      'Increase local foot traffic',
      'Promote seasonal & weekend specials',
      'Drive repeat orders via WhatsApp',
    ]);
    setPreferredPlatforms(['Instagram', 'WhatsApp', 'Facebook']);
    setError(null);
  };

  const handleNextStep = () => {
    if (!businessName.trim()) {
      setError('Please enter your business name.');
      return;
    }
    if (!location.trim()) {
      setError('Please enter your city or neighborhood.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !location.trim()) {
      setError('Please complete your business name and location.');
      return;
    }
    if (!productsServices.trim()) {
      setError('Please list at least one product or service you offer.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const saved = await saveBusinessProfile(
        uid,
        {
          businessName: businessName.trim(),
          category,
          location: location.trim(),
          description: description.trim(),
          productsServices: productsServices.trim(),
          targetAudience: targetAudience.trim() || 'Local neighborhood customers',
          marketingGoals,
          preferredPlatforms,
          onboardingCompleted: true,
        },
        false
      );
      onComplete(saved);
    } catch (err) {
      setError(
        err instanceof Error
          ? 'Could not save your business profile. Please verify your details and try again.'
          : 'Could not save your business profile.'
      );
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#081410] text-[#F4F7F5] relative overflow-hidden flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(34,134,96,0.24)_0%,transparent_70%)]"
      />

      <header className="relative z-10 max-w-4xl w-full mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <BrandMark size="sm" />
        <div className="flex items-center gap-4 text-xs text-[#9EB3A7]">
          <span className="hidden sm:inline truncate max-w-[200px]">{userEmail}</span>
          <button
            type="button"
            onClick={onSignOut}
            className="font-semibold text-white hover:text-[#C6E8A0] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-3xl w-full mx-auto px-5 sm:px-8 py-8 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono text-[#C6E8A0] font-semibold mb-1.5">
              Step {step} of 2
            </p>
            <h1
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-[1.08]"
            >
              {step === 1
                ? 'Tell MarketMate about your business'
                : 'Products, audience & goals'}
            </h1>
            <p className="text-sm text-[#9EB3A7] mt-1.5">
              Every AI caption, campaign plan, and offer will be tailored to these details.
            </p>
          </div>
          <button
            type="button"
            onClick={fillSampleBusiness}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-semibold text-[#C6E8A0] hover:bg-white/[0.11] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Fill Sample Café
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-8">
          <div
            className="h-full bg-[#C6E8A0] transition-all duration-200"
            style={{ width: step === 1 ? '50%' : '100%' }}
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-white/[0.09] rounded-3xl p-6 sm:p-8 space-y-6 figma-surface-3d"
        >
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
            >
              {error}
            </div>
          )}

          {step === 1 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="ob-name"
                    className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                  >
                    Business name
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    required
                    maxLength={120}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Maple Street Coffee"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ob-location"
                    className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                  >
                    Business location
                  </label>
                  <input
                    id="ob-location"
                    type="text"
                    required
                    maxLength={140}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Portland, OR"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#E6EFEA] mb-2">
                  Business category
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-colors ${
                        category === cat
                          ? 'bg-[#C6E8A0] text-[#0B1D16] border-[#C6E8A0]'
                          : 'bg-white/[0.04] text-[#DDEBE3] border-white/10 hover:border-[#C6E8A0]/40'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ob-desc"
                  className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                >
                  Short business description
                </label>
                <textarea
                  id="ob-desc"
                  rows={3}
                  maxLength={800}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What makes your shop special? Mention your style, atmosphere, or local story."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] transition-all figma-btn-lime-3d"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="ob-products"
                  className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                >
                  Main products or services
                </label>
                <textarea
                  id="ob-products"
                  rows={2}
                  required
                  maxLength={600}
                  value={productsServices}
                  onChange={(e) => setProductsServices(e.target.value)}
                  placeholder="Separate with commas, e.g., Espresso drinks, Artisan pastries, Weekend brunch boxes"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-audience"
                  className="block text-sm font-semibold text-[#E6EFEA] mb-1.5"
                >
                  Target audience
                </label>
                <input
                  id="ob-audience"
                  type="text"
                  maxLength={300}
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g., Local families, students, and weekday office commuters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#E6EFEA] mb-2">
                  Marketing goals
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MARKETING_GOALS.map((goal) => {
                    const active = marketingGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleGoal(goal)}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#145C45]/55 border-[#C6E8A0]/60 text-[#C6E8A0] font-semibold'
                            : 'bg-white/[0.04] border-white/10 text-[#DDEBE3] hover:border-[#C6E8A0]/40'
                        }`}
                      >
                        <span>{goal}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#E6EFEA] mb-2">
                  Preferred social media platforms
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {SOCIAL_PLATFORMS.map((plat) => {
                    const active = preferredPlatforms.includes(plat);
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => togglePlatform(plat)}
                        className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#C6E8A0] text-[#0B1D16] border-[#C6E8A0]'
                            : 'bg-white/[0.04] text-[#DDEBE3] border-white/10 hover:border-[#C6E8A0]/40'
                        }`}
                      >
                        {plat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/15 text-sm font-semibold text-[#DDEBE3] hover:bg-white/[0.06] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 transition-all figma-btn-lime-3d"
                >
                  {saving ? 'Saving profile...' : 'Save & Open Workspace'}
                  {!saving && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}
