import { useState } from 'react';
import { Info, Loader2, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_ANALYTICS_BY_RANGE, type DateRangeKey } from '../data/demoData';
import { generateAnalyticsInsights } from '../lib/api';
import type { AnalyticsInsightsResponse, BusinessProfile, Campaign } from '../types';

interface AnalyticsPageProps {
  businessProfile: BusinessProfile;
  campaigns: Campaign[];
}

const DATE_RANGES: Array<{ key: DateRangeKey; label: string }> = [
  { key: '7d', label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: '90d', label: 'Last 90 days' },
];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#0D1F18',
  borderColor: 'rgba(255,255,255,0.14)',
  borderRadius: '14px',
  fontSize: '12px',
  color: '#F4F7F5',
};

export function AnalyticsPage({ businessProfile, campaigns }: AnalyticsPageProps) {
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [aiInsights, setAiInsights] = useState<AnalyticsInsightsResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const snapshot = DEMO_ANALYTICS_BY_RANGE[range];

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await generateAnalyticsInsights({
        businessProfile,
        dateRange: snapshot.label,
        metrics: {
          kpis: snapshot.kpis,
          platformComparison: snapshot.platformComparison,
          campaignComparison: snapshot.campaignComparison,
        },
        campaigns: campaigns.map((c) => ({
          name: c.name,
          platform: c.platform,
          status: c.status,
          budget: c.budget,
        })),
      });
      setAiInsights(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not run AI performance analysis right now.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Date Filter */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
          >
            Marketing Analytics
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Review campaign reach, engagement trends, and channel comparisons.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/[0.05] border border-white/[0.08] rounded-xl self-start sm:self-auto">
          {DATE_RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => {
                setRange(r.key);
                setAiInsights(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                range === r.key
                  ? 'bg-[#145C45] text-[#C6E8A0] border border-[#C6E8A0]/30'
                  : 'text-[#9EB3A7] hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit Simulated Dataset Disclosure */}
      <div className="bg-[#112A21] border border-[#255543] rounded-2xl px-5 py-3.5 flex items-start gap-3 text-xs text-[#CDE0D5]">
        <Info className="w-4 h-4 text-[#C6E8A0] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#C6E8A0]">Simulated Demo Analytics:</span> The
          charts and figures below use a clearly labeled sample dataset for{' '}
          <span className="font-medium text-white">{snapshot.label}</span> so you can explore
          performance comparisons and test the live Gemini AI Performance Assistant.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Impressions',
            value: snapshot.kpis.impressions.toLocaleString(),
            delta: snapshot.kpis.impressionsDelta,
          },
          {
            label: 'Engagement',
            value: snapshot.kpis.engagement.toLocaleString(),
            delta: `${snapshot.kpis.engagementRate}% rate (${snapshot.kpis.engagementDelta})`,
          },
          {
            label: 'Clicks',
            value: snapshot.kpis.clicks.toLocaleString(),
            delta: snapshot.kpis.clicksDelta,
          },
          {
            label: 'Conversions',
            value: snapshot.kpis.conversions.toLocaleString(),
            delta: snapshot.kpis.conversionsDelta,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-white/[0.09] rounded-2xl p-5 figma-surface-3d"
          >
            <div className="text-xs font-medium text-[#9EB3A7]">{kpi.label}</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-white mt-2">
              {kpi.value}
            </div>
            <div className="text-xs font-mono text-[#C6E8A0] mt-1.5">{kpi.delta} · Demo</div>
          </div>
        ))}
      </div>

      {/* Charts Grid Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Campaign Performance */}
        <section className="border border-white/[0.09] rounded-2xl p-6 figma-surface-3d">
          <div className="mb-5">
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold text-white"
            >
              Weekly Campaign Performance
            </h2>
            <p className="text-xs text-[#9EB3A7] mt-0.5">
              Impressions over {snapshot.label.toLowerCase()} · Demo dataset
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={snapshot.weeklyPerformance}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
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
                  contentStyle={DARK_TOOLTIP_STYLE}
                  labelStyle={{ color: '#9EB3A7', marginBottom: '4px' }}
                  cursor={{ fill: 'rgba(198,232,160,0.08)' }}
                />
                <Bar
                  dataKey="impressions"
                  name="Impressions"
                  fill="#C6E8A0"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Engagement Trends */}
        <section className="border border-white/[0.09] rounded-2xl p-6 figma-surface-3d">
          <div className="mb-5">
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold text-white"
            >
              Engagement Rate Trends (%)
            </h2>
            <p className="text-xs text-[#9EB3A7] mt-0.5">
              Channel-by-channel engagement percentage · Demo dataset
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={snapshot.engagementTrend}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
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
                  unit="%"
                />
                <Tooltip
                  contentStyle={DARK_TOOLTIP_STYLE}
                  labelStyle={{ color: '#9EB3A7', marginBottom: '4px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#CDE0D5' }} />
                <Line
                  type="monotone"
                  dataKey="whatsapp"
                  name="WhatsApp"
                  stroke="#C6E8A0"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="instagram"
                  name="Instagram"
                  stroke="#58C89E"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="facebook"
                  name="Facebook"
                  stroke="#F2C18D"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="linkedin"
                  name="LinkedIn"
                  stroke="#8CC4FF"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Charts Grid Row 2: Platform Comparison & Campaign Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-white/[0.09] rounded-2xl p-6 figma-surface-3d">
          <div className="mb-5">
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold text-white"
            >
              Platform Comparison
            </h2>
            <p className="text-xs text-[#9EB3A7] mt-0.5">
              Clicks and estimated conversions by channel · Demo dataset
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={snapshot.platformComparison}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis
                  dataKey="platform"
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
                  contentStyle={DARK_TOOLTIP_STYLE}
                  labelStyle={{ color: '#9EB3A7', marginBottom: '4px' }}
                  cursor={{ fill: 'rgba(198,232,160,0.08)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#CDE0D5' }} />
                <Bar dataKey="clicks" name="Clicks" fill="#3B9E78" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="conversions"
                  name="Conversions"
                  fill="#C6E8A0"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-white/[0.09] rounded-2xl p-6 flex flex-col justify-between figma-surface-3d">
          <div>
            <div className="mb-4">
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xl font-semibold text-white"
              >
                Campaign Comparison
              </h2>
              <p className="text-xs text-[#9EB3A7] mt-0.5">
                Performance breakdown across sample campaigns · Demo dataset
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#7E978B]">
                    <th className="py-2.5 pr-3 font-semibold">Campaign</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Reach</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Clicks</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Conv.</th>
                    <th className="py-2.5 pl-3 font-semibold text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {snapshot.campaignComparison.map((row) => (
                    <tr key={row.name}>
                      <td className="py-3 pr-3 font-semibold text-white">{row.name}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#B5C7BD]">
                        {row.reach.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#B5C7BD]">
                        {row.clicks.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-white font-semibold">
                        {row.conversions}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono text-[#C6E8A0] font-semibold">
                        {row.roiLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[11px] text-[#7E978B] pt-4 border-t border-white/[0.08] mt-4">
            Showing simulated benchmark campaigns for {snapshot.label.toLowerCase()}. Your{' '}
            {campaigns.length} workspace campaign{campaigns.length === 1 ? '' : 's'} are included
            when you run the AI Performance Assistant below.
          </p>
        </section>
      </div>

      {/* AI Performance Assistant */}
      <section className="border border-white/[0.09] rounded-2xl p-6 sm:p-7 figma-surface-3d">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-semibold text-white"
            >
              AI Performance Assistant
            </h2>
            <p className="text-xs text-[#9EB3A7] mt-0.5">
              Uses Gemini AI to analyze the {snapshot.label.toLowerCase()} demo metrics and suggest
              practical improvements for {businessProfile.businessName}.
            </p>
          </div>
          <button
            type="button"
            disabled={analyzing}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-xs font-bold hover:bg-[#b8df8e] disabled:opacity-60 transition-all whitespace-nowrap shrink-0 self-start sm:self-auto figma-btn-lime-3d"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing metrics...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {aiInsights ? 'Refresh AI Analysis' : 'Analyze Metrics with Gemini AI'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
          >
            {error}
          </div>
        )}

        {aiInsights ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm text-[#F4F7F5] leading-relaxed">{aiInsights.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08]">
              {(aiInsights.recommendations ?? []).map((rec, idx) => (
                <div
                  key={idx}
                  className="bg-[#091712] border border-white/10 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-white">{rec.title}</span>
                    <span className="font-mono text-[#C6E8A0] font-semibold shrink-0">
                      {rec.priority}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#7E978B]">{rec.metricBasis}</div>
                  <p className="text-xs text-[#B5C7BD] leading-relaxed pt-1">{rec.action}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 text-sm text-[#9EB3A7] leading-relaxed">
            Example insight: &ldquo;Instagram engagement ({snapshot.platformComparison[0].engagementRate}
            %) and WhatsApp engagement ({snapshot.platformComparison[1].engagementRate}%) are higher
            than Facebook ({snapshot.platformComparison[2].engagementRate}%) in this demo dataset.
            Click{' '}
            <span className="font-semibold text-[#C6E8A0]">Analyze Metrics with Gemini AI</span> to
            generate a full set of tailored recommendations.&rdquo;
          </div>
        )}
      </section>
    </div>
  );
}
