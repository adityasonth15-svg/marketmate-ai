import { useState } from 'react';
import {
  Calendar,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAMPAIGN_PLATFORMS,
  type BusinessProfile,
  type Campaign,
  type CampaignAiPlan,
  type CampaignPlatform,
  type CampaignStatus,
} from '../types';
import { generateCampaignPlan } from '../lib/api';

interface CampaignPlannerPageProps {
  businessProfile: BusinessProfile;
  campaigns: Campaign[];
  onCreateCampaign: (input: {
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
  }) => Promise<void>;
  onUpdateCampaign: (
    id: string,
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
  ) => Promise<void>;
  onDeleteCampaign: (id: string) => Promise<void>;
  onSeedSampleCampaigns: () => Promise<void>;
}

const STATUS_FILTERS: Array<'All' | CampaignStatus> = ['All', 'Draft', 'Active', 'Completed'];

export function CampaignPlannerPage({
  businessProfile,
  campaigns,
  onCreateCampaign,
  onUpdateCampaign,
  onDeleteCampaign,
  onSeedSampleCampaigns,
}: CampaignPlannerPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | CampaignStatus>('All');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [viewingCampaign, setViewingCampaign] = useState<Campaign | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [product, setProduct] = useState('');
  const [objective, setObjective] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [platform, setPlatform] = useState<CampaignPlatform>('Instagram');
  const [budget, setBudget] = useState('150');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [status, setStatus] = useState<CampaignStatus>('Draft');
  const [aiPlan, setAiPlan] = useState<CampaignAiPlan | undefined>(undefined);

  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.product.toLowerCase().includes(q) ||
      c.platform.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openCreateForm = () => {
    const firstProduct = (businessProfile.productsServices ?? '').split(',')[0]?.trim() || '';
    setEditingCampaign(null);
    setName('');
    setProduct(firstProduct);
    setObjective('');
    setTargetAudience(businessProfile.targetAudience || '');
    setPlatform(businessProfile.preferredPlatforms?.[0] || 'Instagram');
    setBudget('150');
    const today = new Date();
    const end = new Date();
    end.setDate(today.getDate() + 14);
    setStartDate(today.toISOString().slice(0, 10));
    setEndDate(end.toISOString().slice(0, 10));
    setStatus('Draft');
    setAiPlan(undefined);
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (camp: Campaign) => {
    if (camp.status === 'Completed') return;
    setEditingCampaign(camp);
    setName(camp.name);
    setProduct(camp.product);
    setObjective(camp.objective);
    setTargetAudience(camp.targetAudience);
    setPlatform(camp.platform);
    setBudget(String(camp.budget));
    setStartDate(camp.startDate);
    setEndDate(camp.endDate);
    setStatus(camp.status);
    setAiPlan(camp.aiPlan);
    setError(null);
    setFormOpen(true);
  };

  const handleGenerateAiPlan = async () => {
    if (!name.trim() || !product.trim() || !objective.trim()) {
      setError('Enter campaign name, product, and objective before generating an AI plan.');
      return;
    }
    setGeneratingPlan(true);
    setError(null);
    try {
      const res = await generateCampaignPlan({
        businessProfile,
        campaignName: name.trim(),
        product: product.trim(),
        objective: objective.trim(),
        targetAudience: targetAudience.trim(),
        platform,
        budget: Number(budget) || 0,
        startDate,
        endDate,
      });
      setAiPlan(res.plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate AI campaign plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleGeneratePlanForExisting = async (camp: Campaign) => {
    if (camp.status === 'Completed') return;
    setGeneratingPlan(true);
    setError(null);
    try {
      const res = await generateCampaignPlan({
        businessProfile,
        campaignName: camp.name,
        product: camp.product,
        objective: camp.objective,
        targetAudience: camp.targetAudience,
        platform: camp.platform,
        budget: camp.budget,
        startDate: camp.startDate,
        endDate: camp.endDate,
      });
      await onUpdateCampaign(camp.id, { aiPlan: res.plan });
      setViewingCampaign({ ...camp, aiPlan: res.plan });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate AI campaign plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !product.trim() || !objective.trim()) {
      setError('Please fill in campaign name, product, and objective.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        product: product.trim(),
        objective: objective.trim(),
        targetAudience: targetAudience.trim(),
        platform,
        budget: Math.max(0, Number(budget) || 0),
        startDate,
        endDate,
        status,
        ...(aiPlan ? { aiPlan } : {}),
      };
      if (editingCampaign) {
        await onUpdateCampaign(editingCampaign.id, payload);
      } else {
        await onCreateCampaign(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save campaign.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (camp: Campaign, nextStatus: CampaignStatus) => {
    if (camp.status === 'Completed') return;
    try {
      await onUpdateCampaign(camp.id, { status: nextStatus });
      if (viewingCampaign?.id === camp.id) {
        setViewingCampaign({ ...viewingCampaign, status: nextStatus });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update campaign status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
          >
            Campaign Planner
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Organize local campaigns, track status, and build AI-powered launch plans.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] transition-all whitespace-nowrap self-start sm:self-auto figma-btn-lime-3d"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white/[0.05] border border-white/[0.08] rounded-xl self-start">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                  : 'text-[#9EB3A7] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7E978B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-white/15 bg-[#091712] text-xs text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
          />
        </div>
      </div>

      {error && !formOpen && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
        >
          {error}
        </div>
      )}

      {/* Campaign Cards */}
      {campaigns.length === 0 ? (
        <div className="border border-white/[0.09] rounded-2xl p-12 text-center figma-surface-3d">
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-2xl font-semibold text-white mb-1.5"
          >
            No marketing campaigns yet
          </h2>
          <p className="text-sm text-[#9EB3A7] max-w-md mx-auto mb-6">
            Start with a weekend promotion, product launch, or WhatsApp regular customer offer.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] figma-btn-lime-3d"
            >
              <Plus className="w-4 h-4" />
              Create First Campaign
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                try {
                  await onSeedSampleCampaigns();
                } finally {
                  setSeeding(false);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.05] text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.1] disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C6E8A0]" />
              {seeding ? 'Loading samples...' : 'Load 3 Sample Campaigns'}
            </button>
          </div>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="border border-white/[0.09] rounded-2xl p-10 text-center text-sm text-[#9EB3A7] figma-surface-3d">
          No campaigns match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCampaigns.map((camp) => (
            <article
              key={camp.id}
              className="border border-white/[0.09] hover:border-[#C6E8A0]/25 rounded-2xl p-6 flex flex-col justify-between figma-surface-3d transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="text-[#9EB3A7]">
                    {camp.platform} ·{' '}
                    <span
                      className={`font-semibold ${
                        camp.status === 'Active'
                          ? 'text-[#C6E8A0]'
                          : camp.status === 'Completed'
                            ? 'text-[#7E978B]'
                            : 'text-[#F2C18D]'
                      }`}
                    >
                      {camp.status}
                    </span>
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-white">
                    ${camp.budget.toLocaleString()}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white mb-1.5">{camp.name}</h2>
                <p className="text-xs text-[#9EB3A7] leading-relaxed mb-4">{camp.objective}</p>

                <div className="space-y-1.5 pt-3 border-t border-white/[0.08] text-xs text-[#9EB3A7]">
                  <div>
                    <span className="font-semibold text-[#E6EFEA]">Product:</span> {camp.product}
                  </div>
                  <div className="truncate">
                    <span className="font-semibold text-[#E6EFEA]">Audience:</span>{' '}
                    {camp.targetAudience || 'Local customers'}
                  </div>
                  <div className="flex items-center gap-1.5 text-[#7E978B]">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono text-[11px]">
                      {camp.startDate || 'TBD'} → {camp.endDate || 'TBD'}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-[#C6E8A0] pt-1">
                    {camp.aiPlan ? 'AI Strategy Plan attached' : 'No AI plan generated yet'}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-2.5">
                {camp.status !== 'Completed' && (
                  <div className="flex items-center gap-2 text-xs">
                    {camp.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(camp, 'Active')}
                        className="text-[#C6E8A0] font-semibold hover:underline"
                      >
                        Mark Active
                      </button>
                    )}
                    {camp.status === 'Active' && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(camp, 'Completed')}
                        className="text-[#C6E8A0] font-semibold hover:underline"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingCampaign(camp)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#145C45]/55 border border-[#C6E8A0]/25 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/80"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </button>
                    {camp.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => openEditForm(camp)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-xs font-semibold text-[#E6EFEA] hover:bg-white/[0.1]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    )}
                  </div>

                  {confirmDeleteId === camp.id ? (
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteCampaign(camp.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-1 rounded-md bg-[#B91C1C] text-white font-semibold"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[#9EB3A7] hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(camp.id)}
                      aria-label={`Delete ${camp.name}`}
                      className="p-1.5 rounded-lg text-[#7E978B] hover:text-[#FCA5A5] hover:bg-[#2B1215]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[4px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0E2019] border border-white/15 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 text-[#F4F7F5]">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl font-semibold text-white"
                >
                  {editingCampaign ? 'Edit Campaign' : 'Create Marketing Campaign'}
                </h2>
                <p className="text-xs text-[#9EB3A7] mt-0.5">
                  Define your details and optionally generate an AI campaign strategy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#9EB3A7] hover:bg-white/[0.08] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    Campaign name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Spring Weekend Special"
                    className="w-full px-3.5 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    Featured product or service
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    placeholder="e.g., Weekend Brunch Box"
                    className="w-full px-3.5 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                  Campaign objective
                </label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="e.g., Drive 50 local weekend walk-ins and 20 WhatsApp pre-orders"
                  className="w-full px-3.5 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                  Target audience
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g., Neighborhood families & weekend visitors"
                  className="w-full px-3.5 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    Marketing platform
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as CampaignPlatform)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                  >
                    {CAMPAIGN_PLATFORMS.map((p) => (
                      <option key={p} value={p} className="bg-[#0B1B15] text-white">
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    Budget (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm font-mono text-white focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CampaignStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm text-white focus:border-[#C6E8A0] focus:outline-none"
                  >
                    <option value="Draft" className="bg-[#0B1B15] text-white">
                      Draft
                    </option>
                    <option value="Active" className="bg-[#0B1B15] text-white">
                      Active
                    </option>
                    <option value="Completed" className="bg-[#0B1B15] text-white">
                      Completed
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    Start date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm font-mono text-white focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E6EFEA] mb-1">
                    End date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#091712] text-sm font-mono text-white focus:border-[#C6E8A0] focus:outline-none"
                  />
                </div>
              </div>

              {/* AI Campaign Plan Generator inside Form */}
              <div className="pt-4 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="text-sm font-bold text-white">AI Campaign Suggestions</div>
                    <div className="text-xs text-[#9EB3A7]">
                      Generates strategy, content ideas, schedule &amp; budget allocation
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={generatingPlan}
                    onClick={handleGenerateAiPlan}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#145C45]/60 border border-[#C6E8A0]/30 text-[#C6E8A0] text-xs font-semibold hover:bg-[#145C45]/85 disabled:opacity-60"
                  >
                    {generatingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Generating plan...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        {aiPlan ? 'Regenerate AI Plan' : 'Generate AI Plan'}
                      </>
                    )}
                  </button>
                </div>

                {aiPlan && (
                  <div className="bg-[#091712] border border-white/10 rounded-xl p-4 space-y-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#C6E8A0]">Strategy: </span>
                      <span className="text-[#E6EFEA]">{aiPlan.strategy}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#C6E8A0]">
                        Content ideas ({(aiPlan.contentIdeas ?? []).length}):{' '}
                      </span>
                      <span className="text-[#9EB3A7]">
                        {(aiPlan.contentIdeas ?? []).map((c) => c.title).join(' · ')}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-full border border-white/15 text-sm font-semibold text-[#9EB3A7] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 figma-btn-lime-3d"
                >
                  {saving ? 'Saving...' : editingCampaign ? 'Save Changes' : 'Save Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Campaign Details Modal */}
      {viewingCampaign && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[4px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0E2019] border border-white/15 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-[#F4F7F5]">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <div className="text-xs text-[#C6E8A0] font-medium mb-1">
                  {viewingCampaign.platform} · {viewingCampaign.status} · $
                  {viewingCampaign.budget.toLocaleString()} budget
                </div>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-3xl font-semibold text-white"
                >
                  {viewingCampaign.name}
                </h2>
                <p className="text-sm text-[#9EB3A7] mt-1">{viewingCampaign.objective}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingCampaign(null)}
                aria-label="Close details"
                className="p-2 rounded-lg text-[#9EB3A7] hover:bg-white/[0.08] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pb-4 border-b border-white/[0.08]">
              <div>
                <div className="text-[#7E978B]">Product / Service</div>
                <div className="font-semibold text-white mt-0.5">{viewingCampaign.product}</div>
              </div>
              <div>
                <div className="text-[#7E978B]">Target Audience</div>
                <div className="font-semibold text-white mt-0.5">
                  {viewingCampaign.targetAudience || 'Local customers'}
                </div>
              </div>
              <div>
                <div className="text-[#7E978B]">Schedule Window</div>
                <div className="font-mono font-semibold text-white mt-0.5">
                  {viewingCampaign.startDate || 'TBD'} to {viewingCampaign.endDate || 'TBD'}
                </div>
              </div>
            </div>

            {viewingCampaign.aiPlan ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-[#C6E8A0] mb-1.5">Campaign Strategy</h3>
                  <p className="text-sm text-[#DDEBE3] leading-relaxed">
                    {viewingCampaign.aiPlan.strategy}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#C6E8A0] mb-1.5">Audience Angle</h3>
                  <p className="text-sm text-[#DDEBE3] leading-relaxed">
                    {viewingCampaign.aiPlan.targetAudience}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08]">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-3">Content Ideas</h3>
                    <div className="space-y-3">
                      {(viewingCampaign.aiPlan.contentIdeas ?? []).map((idea, idx) => (
                        <div key={idx} className="pb-3 border-b border-white/[0.08] last:border-0">
                          <div className="text-xs font-bold text-white">
                            {idea.title}{' '}
                            <span className="font-normal text-[#C6E8A0]">· {idea.format}</span>
                          </div>
                          <p className="text-xs text-[#9EB3A7] mt-1 leading-relaxed">
                            {idea.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white mb-3">
                      Recommended Posting Schedule
                    </h3>
                    <div className="space-y-3">
                      {(viewingCampaign.aiPlan.postingSchedule ?? []).map((slot, idx) => (
                        <div key={idx} className="pb-3 border-b border-white/[0.08] last:border-0">
                          <div className="text-xs font-mono text-[#C6E8A0] font-semibold">
                            {slot.timing} · {slot.channel}
                          </div>
                          <p className="text-xs text-[#9EB3A7] mt-1">{slot.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/[0.08]">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-3">
                      Suggested Budget Allocation
                    </h3>
                    <div className="space-y-3">
                      {(viewingCampaign.aiPlan.budgetAllocation ?? []).map((b, idx) => (
                        <div key={idx}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-white">{b.category}</span>
                            <span className="font-mono text-[#C6E8A0] font-semibold">
                              {b.percentage}% ($
                              {Math.round((viewingCampaign.budget * b.percentage) / 100)})
                            </span>
                          </div>
                          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#C6E8A0]"
                              style={{ width: `${Math.min(100, b.percentage)}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-[#7E978B] mt-1">{b.rationale}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white mb-3">Expected Objectives</h3>
                    <ul className="space-y-2 text-xs text-[#DDEBE3]">
                      {(viewingCampaign.aiPlan.expectedObjectives ?? []).map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-[#C6E8A0] font-semibold">
                            0{idx + 1}.
                          </span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center bg-[#091712] rounded-xl border border-white/10 px-6">
                <p className="text-sm font-semibold text-white mb-1">
                  No AI strategy plan generated yet
                </p>
                <p className="text-xs text-[#9EB3A7] mb-4">
                  Generate a complete strategy, weekly posting schedule, and budget split with
                  Gemini AI.
                </p>
                {viewingCampaign.status !== 'Completed' && (
                  <button
                    type="button"
                    disabled={generatingPlan}
                    onClick={() => handleGeneratePlanForExisting(viewingCampaign)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] disabled:opacity-60"
                  >
                    {generatingPlan ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Generating AI Plan...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Generate AI Campaign Plan
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              {viewingCampaign.status === 'Completed' ? (
                <span className="text-xs text-[#7E978B]">
                  Completed campaigns are archived and locked from editing.
                </span>
              ) : (
                <button
                  type="button"
                  disabled={generatingPlan}
                  onClick={() => handleGeneratePlanForExisting(viewingCampaign)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6E8A0] hover:underline disabled:opacity-60"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {generatingPlan ? 'Refreshing AI Plan...' : 'Refresh AI Plan'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingCampaign(null)}
                className="px-4 py-2 rounded-full bg-white/[0.08] border border-white/15 text-white text-xs font-semibold hover:bg-white/[0.14]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
