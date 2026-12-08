import { useState } from 'react';
import { ArrowRight, Check, Copy, Info } from 'lucide-react';
import { getDemoCustomerSegments } from '../data/demoData';
import type { AppPage, BusinessProfile } from '../types';

interface CustomerInsightsPageProps {
  businessProfile: BusinessProfile;
  onNavigate: (page: AppPage) => void;
}

export function CustomerInsightsPage({
  businessProfile,
  onNavigate,
}: CustomerInsightsPageProps) {
  const segments = getDemoCustomerSegments(businessProfile.category);
  const [selectedId, setSelectedId] = useState<string>(segments[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSegment = segments.find((s) => s.id === selectedId) ?? segments[0];

  const handleCopyHook = async (id: string, hook: string) => {
    try {
      await navigator.clipboard.writeText(hook);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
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
            Customer Insights
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Illustrative customer groups and messaging playbooks for{' '}
            {businessProfile.businessName}.
          </p>
        </div>
        <div className="text-xs text-[#7E978B]">
          Category: <span className="text-[#C6E8A0]">{businessProfile.category}</span> · Sample
          market personas
        </div>
      </div>

      {/* Transparent Sample Data Notice */}
      <div className="bg-[#112A21] border border-[#255543] rounded-2xl px-5 py-3.5 flex items-start gap-3 text-xs text-[#CDE0D5]">
        <Info className="w-4 h-4 text-[#C6E8A0] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#C6E8A0]">Sample Customer Personas:</span> These
          five segments are illustrative market research templates tailored to a{' '}
          {businessProfile.category.toLowerCase()}. MarketMate AI does not collect or store
          personal data about your real customers.
        </p>
      </div>

      {/* Distribution Overview Bar */}
      <section className="border border-white/[0.09] rounded-2xl p-6 figma-surface-3d">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-bold text-white">
            Estimated Local Audience Mix (Demo Benchmark)
          </h2>
          <span className="text-xs text-[#7E978B]">Click any segment below to inspect</span>
        </div>

        <div className="h-3 rounded-full overflow-hidden flex gap-0.5 bg-white/[0.08] mb-5">
          {segments.map((seg, idx) => {
            const fills = ['#C6E8A0', '#58C89E', '#2F946E', '#F2C18D', '#8CC4FF'];
            return (
              <button
                key={seg.id}
                type="button"
                title={`${seg.name}: ${seg.sharePercent}%`}
                onClick={() => setSelectedId(seg.id)}
                style={{ width: `${seg.sharePercent}%`, backgroundColor: fills[idx] }}
                className={`h-full transition-opacity ${
                  selectedId === seg.id ? 'opacity-100' : 'opacity-60 hover:opacity-95'
                }`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {segments.map((seg) => {
            const isSelected = seg.id === activeSegment.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSelectedId(seg.id)}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  isSelected
                    ? 'bg-[#145C45] text-white border-[#C6E8A0]/60 shadow-[0_8px_20px_rgba(0,0,0,0.35)]'
                    : 'bg-white/[0.04] text-[#DDEBE3] border-white/[0.09] hover:border-[#C6E8A0]/40'
                }`}
              >
                <div
                  className={`text-lg font-bold font-mono tabular-nums ${
                    isSelected ? 'text-[#C6E8A0]' : 'text-[#8EC9A8]'
                  }`}
                >
                  {seg.sharePercent}%
                </div>
                <div className="text-xs font-semibold mt-0.5 leading-snug">{seg.name}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Focused Segment Playbook */}
      <section className="border border-white/[0.09] rounded-2xl p-6 sm:p-8 space-y-6 figma-surface-3d">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <div className="text-xs text-[#9EB3A7] mb-1">
              Demo Segment Share: {activeSegment.sharePercent}% · Typical spend:{' '}
              <span className="font-mono text-white">{activeSegment.avgOrderLabel}</span> · Peak
              window: {activeSegment.peakWindow}
            </div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl font-semibold text-white"
            >
              {activeSegment.name}
            </h2>
          </div>
          <div className="text-xs text-[#9EB3A7] md:text-right">
            <div className="text-[#7E978B]">Recommended platforms</div>
            <div className="font-semibold text-[#C6E8A0] mt-0.5">
              {activeSegment.recommendedPlatforms.join(' · ')}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C6E8A0] mb-3">
              Customer Characteristics
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DDEBE3] leading-relaxed">
              {activeSegment.characteristics.map((c) => (
                <li key={c} className="pb-2 border-b border-white/[0.07] last:border-0">
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C6E8A0] mb-3">
              Interests
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DDEBE3] leading-relaxed">
              {activeSegment.interests.map((item) => (
                <li key={item} className="pb-2 border-b border-white/[0.07] last:border-0">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#C6E8A0] mb-3">
              Shopping Preferences
            </h3>
            <ul className="space-y-2.5 text-sm text-[#DDEBE3] leading-relaxed">
              {activeSegment.shoppingPreferences.map((pref) => (
                <li key={pref} className="pb-2 border-b border-white/[0.07] last:border-0">
                  {pref}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Suggested Marketing Approach & Ready Hook */}
        <div className="pt-6 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <h3 className="text-sm font-bold text-white mb-1.5">Suggested Marketing Approach</h3>
            <p className="text-sm text-[#B5C7BD] leading-relaxed">
              {activeSegment.marketingApproach}
            </p>
          </div>
          <div className="lg:col-span-5 bg-[#091712] border border-white/10 rounded-xl p-4 space-y-3">
            <div className="text-xs font-semibold text-[#C6E8A0]">Sample Messaging Hook</div>
            <p className="text-sm text-white leading-relaxed">
              &ldquo;{activeSegment.sampleHook}&rdquo;
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => handleCopyHook(activeSegment.id, activeSegment.sampleHook)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6E8A0] hover:underline"
              >
                {copiedId === activeSegment.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied hook
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy hook
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E6EFEA] hover:text-[#C6E8A0]"
              >
                Write post for this group
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Comparison Table of All 5 Groups */}
      <section className="border border-white/[0.09] rounded-2xl overflow-hidden figma-surface-3d">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">All Customer Segments at a Glance</h2>
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="text-xs font-semibold text-[#C6E8A0] hover:underline"
          >
            Create tailored offers
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#7E978B] bg-white/[0.03]">
                <th className="py-3 px-6 font-semibold">Segment</th>
                <th className="py-3 px-4 font-semibold text-right">Est. Share</th>
                <th className="py-3 px-4 font-semibold">Avg. Order</th>
                <th className="py-3 px-4 font-semibold">Best Platforms</th>
                <th className="py-3 px-6 font-semibold">Peak Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {segments.map((seg) => (
                <tr
                  key={seg.id}
                  onClick={() => setSelectedId(seg.id)}
                  className={`cursor-pointer transition-colors ${
                    seg.id === activeSegment.id ? 'bg-[#145C45]/30' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <td className="py-3.5 px-6 font-semibold text-white">{seg.name}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#C6E8A0] font-semibold">
                    {seg.sharePercent}%
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-[#DDEBE3]">
                    {seg.avgOrderLabel}
                  </td>
                  <td className="py-3.5 px-4 text-[#9EB3A7]">
                    {seg.recommendedPlatforms.join(', ')}
                  </td>
                  <td className="py-3.5 px-6 text-[#9EB3A7]">{seg.peakWindow}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
