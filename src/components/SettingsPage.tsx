import { useState } from 'react';
import { Check, LogOut, Save } from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  MARKETING_GOALS,
  SOCIAL_PLATFORMS,
  type BusinessCategory,
  type BusinessProfile,
  type SocialPlatform,
} from '../types';

interface SettingsPageProps {
  businessProfile: BusinessProfile;
  userEmail: string;
  onUpdateProfile: (
    profile: Omit<BusinessProfile, 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onSignOut: () => void;
}

export function SettingsPage({
  businessProfile,
  userEmail,
  onUpdateProfile,
  onSignOut,
}: SettingsPageProps) {
  const [businessName, setBusinessName] = useState(businessProfile.businessName);
  const [category, setCategory] = useState<BusinessCategory>(businessProfile.category);
  const [location, setLocation] = useState(businessProfile.location);
  const [description, setDescription] = useState(businessProfile.description);
  const [productsServices, setProductsServices] = useState(businessProfile.productsServices);
  const [targetAudience, setTargetAudience] = useState(businessProfile.targetAudience);
  const [marketingGoals, setMarketingGoals] = useState<string[]>(businessProfile.marketingGoals);
  const [preferredPlatforms, setPreferredPlatforms] = useState<SocialPlatform[]>(
    businessProfile.preferredPlatforms
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !location.trim()) {
      setError('Business name and location are required.');
      return;
    }

    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await onUpdateProfile({
        businessName: businessName.trim(),
        category,
        location: location.trim(),
        description: description.trim(),
        productsServices: productsServices.trim(),
        targetAudience: targetAudience.trim(),
        marketingGoals,
        preferredPlatforms,
        onboardingCompleted: true,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update business settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
        >
          Settings
        </h1>
        <p className="text-sm text-[#9EB3A7] mt-1">
          Keep your business details up to date so MarketMate AI tailors every recommendation.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-white/[0.09] rounded-2xl p-6 sm:p-8 space-y-6 figma-surface-3d"
      >
        <div className="pb-4 border-b border-white/[0.08]">
          <h2 className="text-base font-bold text-white">Business Profile</h2>
          <p className="text-xs text-[#9EB3A7] mt-0.5">
            Used across AI Content Studio, Campaign Planner, Offers, and AI Assistant.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
          >
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="p-3.5 rounded-xl bg-[#112A21] border border-[#255543] text-xs text-[#C6E8A0] font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" />
            Business profile saved to your workspace.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
              Business name
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
              Business location
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
            Business category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BusinessCategory)}
            className="w-full sm:w-72 px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
          >
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#0B1B15] text-white">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">Description</label>
          <textarea
            rows={3}
            maxLength={800}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
            Products / Services
          </label>
          <textarea
            rows={2}
            maxLength={600}
            value={productsServices}
            onChange={(e) => setProductsServices(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#E6EFEA] mb-1.5">
            Target audience
          </label>
          <input
            type="text"
            maxLength={300}
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-sm font-semibold text-[#E6EFEA] mb-2">Marketing goals</span>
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
                      ? 'bg-[#145C45]/55 border-[#C6E8A0]/50 text-[#C6E8A0] font-semibold'
                      : 'bg-white/[0.04] border-white/10 text-[#DDEBE3] hover:border-[#C6E8A0]/35'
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
            Preferred social platforms
          </span>
          <div className="flex flex-wrap gap-2">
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
                      : 'bg-white/[0.04] text-[#DDEBE3] border-white/10 hover:border-[#C6E8A0]/35'
                  }`}
                >
                  {plat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-white/[0.08] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 figma-btn-lime-3d"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Business Profile'}
          </button>
        </div>
      </form>

      {/* Account Card */}
      <section className="border border-white/[0.09] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 figma-surface-3d">
        <div>
          <h2 className="text-sm font-bold text-white">Connected Account</h2>
          <p className="text-xs text-[#9EB3A7] mt-0.5">
            Signed in with Google as <strong className="text-white">{userEmail}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/[0.05] text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.11] self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </section>
    </div>
  );
}
