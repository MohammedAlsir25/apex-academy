'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { DailyApiVolumePoint, SpendStatusReport } from '@/lib/server/spend-guard';

interface AdminApiVolumeChartProps {
  spend: SpendStatusReport;
}

type WindowRange = 7 | 14;
type ScaleMode = 'cap' | 'activity';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: DailyApiVolumePoint;
  }>;
}

function ApiVolumeTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const statusText =
    point.totalApiCalls >= point.dailyApiCap
      ? 'Cap Exceeded'
      : point.totalApiCalls >= point.warningThreshold
        ? 'Warning Threshold'
        : 'Within Cap';

  const statusColorClass =
    point.totalApiCalls >= point.dailyApiCap
      ? 'text-[#DC2626]'
      : point.totalApiCalls >= point.warningThreshold
        ? 'text-[#D97706]'
        : 'text-[#15803D]';

  return (
    <div className="bg-white text-[#00205B] border border-slate-200 rounded-xl p-3.5 shadow-lg text-xs min-w-[220px]">
      <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <span className="font-bold text-[#00205B]">{point.date}</span>
        <span className={`font-bold ${statusColorClass}`}>{statusText}</span>
      </div>

      <div className="mt-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#00205B]/70">API Writes</span>
          <span className="font-mono font-bold tabular-nums">
            {point.apiWrites.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#00205B]/70">Webhook Events</span>
          <span className="font-mono font-bold tabular-nums">
            {point.webhookEvents.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-slate-100">
          <span className="font-bold text-[#00205B]">Total API Calls</span>
          <span className="font-mono font-extrabold tabular-nums text-[#003087]">
            {point.totalApiCalls.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#00205B]/70">DAILY_API_CALL_CAP</span>
          <span className="font-mono font-bold tabular-nums text-[#DC2626]">
            {point.dailyApiCap.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#00205B]/70">Cap Utilization</span>
          <span className="font-mono font-bold tabular-nums">{point.utilizationPct}%</span>
        </div>
      </div>
    </div>
  );
}

export function AdminApiVolumeChart({ spend }: AdminApiVolumeChartProps) {
  const [windowRange, setWindowRange] = useState<WindowRange>(14);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('cap');

  const series = useMemo(() => {
    const source = spend.dailySeries ?? [];
    if (source.length === 0) {
      const totalToday = spend.counters.api_writes + spend.counters.webhook_events;
      const warningThreshold = Math.max(
        1,
        Math.floor((spend.rules.dailyApiCap * spend.rules.warningThresholdPct) / 100)
      );
      return [
        {
          date: spend.usageDate,
          label: spend.usageDate,
          apiWrites: spend.counters.api_writes,
          webhookEvents: spend.counters.webhook_events,
          emailSends: spend.counters.email_sends,
          totalApiCalls: totalToday,
          dailyApiCap: spend.rules.dailyApiCap,
          warningThreshold,
          utilizationPct: Math.round((totalToday / Math.max(1, spend.rules.dailyApiCap)) * 100),
        },
      ];
    }
    return source.slice(-windowRange);
  }, [spend, windowRange]);

  const activeCap = spend.rules.dailyApiCap;
  const warningPct = spend.rules.warningThresholdPct;
  const warningThreshold = Math.max(1, Math.floor((activeCap * warningPct) / 100));

  const todayPoint = series[series.length - 1];
  const todayCalls = todayPoint?.totalApiCalls ?? spend.counters.api_writes + spend.counters.webhook_events;
  const todayPct = Math.round((todayCalls / Math.max(1, activeCap)) * 100);
  const peakCalls = series.reduce((max, pt) => Math.max(max, pt.totalApiCalls), 0);
  const totalWindowCalls = series.reduce((sum, pt) => sum + pt.totalApiCalls, 0);
  const remainingHeadroom = Math.max(0, activeCap - todayCalls);

  const yAxisMax = useMemo(() => {
    if (scaleMode === 'activity') {
      return Math.max(10, Math.ceil(Math.max(peakCalls, 5) * 1.25));
    }
    return Math.ceil(Math.max(activeCap, peakCalls) * 1.12);
  }, [activeCap, peakCalls, scaleMode]);

  const thresholdState: 'nominal' | 'warning' | 'exceeded' =
    todayCalls >= activeCap
      ? 'exceeded'
      : todayCalls >= warningThreshold
        ? 'warning'
        : 'nominal';

  return (
    <section
      aria-label="Daily API Call Volume Monitor"
      data-testid="admin-api-volume-widget"
      className="rounded-2xl bg-white text-[#00205B] border border-slate-200 overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0056D2]">
            <Activity className="w-4 h-4 text-[#F2A900] shrink-0" />
            <span>API Throughput &amp; Rate Limit Thresholds</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-[#5B6B82] normal-case">
              DAILY_API_CALL_CAP={spend.envDailyApiCap.toLocaleString()}
            </span>
          </div>
          <h2 className="mt-1 text-lg font-extrabold text-[#0F172A]">
            Daily API Call Volume vs. Cap Threshold
          </h2>
        </div>

        {/* Interactive Range & Axis Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200"
            role="group"
            aria-label="Chart date range"
          >
            {([7, 14] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setWindowRange(days)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  windowRange === days
                    ? 'bg-[#0056D2] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200"
            role="group"
            aria-label="Y-axis scale mode"
          >
            <button
              type="button"
              onClick={() => setScaleMode('cap')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                scaleMode === 'cap'
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Cap Scale
            </button>
            <button
              type="button"
              onClick={() => setScaleMode('activity')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                scaleMode === 'activity'
                  ? 'bg-[#0056D2] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Zoom Activity
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border whitespace-nowrap ${
              thresholdState === 'exceeded'
                ? 'bg-red-50 border-red-200 text-[#DC2626]'
                : thresholdState === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-[#D97706]'
                  : 'bg-emerald-50 border-emerald-200 text-[#15803D]'
            }`}
          >
            {thresholdState === 'exceeded' ? (
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            ) : thresholdState === 'warning' ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {thresholdState === 'exceeded'
                ? 'Cap Exceeded'
                : thresholdState === 'warning'
                  ? `Warning >= ${warningPct}%`
                  : 'Nominal Within Cap'}
            </span>
          </span>
        </div>
      </div>

      {/* Tabular Summary Strip (Single-Elevation Hairline Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/60">
        <div className="px-6 py-4">
          <p className="text-xs font-medium text-[#00205B]/65">Today&apos;s API Calls</p>
          <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-[#00205B]">
            {todayCalls.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] font-mono tabular-nums text-[#00205B]/65">
            {todayPct}% of daily limit
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs font-medium text-[#00205B]/65">Active Cap (DAILY_API_CALL_CAP)</p>
          <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-[#DC2626]">
            {activeCap.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] font-mono tabular-nums text-[#00205B]/65">
            Warn at {warningThreshold.toLocaleString()} ({warningPct}%)
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs font-medium text-[#00205B]/65">
            Peak Day ({windowRange}D Window)
          </p>
          <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-[#003087]">
            {peakCalls.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] font-mono tabular-nums text-[#00205B]/65">
            {totalWindowCalls.toLocaleString()} total in {windowRange}d
          </p>
        </div>

        <div className="px-6 py-4">
          <p className="text-xs font-medium text-[#00205B]/65">Remaining Headroom Today</p>
          <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-[#15803D]">
            {remainingHeadroom.toLocaleString()}
          </p>
          <p className="mt-0.5 text-[11px] text-[#00205B]/65">
            Includes writes &amp; webhooks
          </p>
        </div>
      </div>

      {/* Recharts Bar + Threshold Visualization */}
      <div className="p-6">
        <div className="w-full h-[290px]" data-testid="admin-api-volume-chart-area">
          <ResponsiveContainer width="100%" height={290} minWidth={0}>
            <ComposedChart
              data={series}
              margin={{ top: 18, right: 20, left: 4, bottom: 4 }}
              barCategoryGap="24%"
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#334155', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, yAxisMax]}
                allowDecimals={false}
                width={54}
                tickFormatter={(val: number) => val.toLocaleString()}
                tick={{ fill: '#334155', fontSize: 11, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(0, 48, 135, 0.05)' }}
                content={<ApiVolumeTooltip />}
              />

              {scaleMode === 'cap' && (
                <>
                  <ReferenceLine
                    y={warningThreshold}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                    label={{
                      value: `Warning (${warningPct}%): ${warningThreshold.toLocaleString()}`,
                      position: 'insideTopRight',
                      fill: '#B45309',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                  <ReferenceLine
                    y={activeCap}
                    stroke="#DC2626"
                    strokeWidth={2}
                    strokeDasharray="6 3"
                    label={{
                      value: `DAILY_API_CALL_CAP (${activeCap.toLocaleString()})`,
                      position: 'insideTopLeft',
                      fill: '#DC2626',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                </>
              )}

              <Bar
                dataKey="apiWrites"
                name="Authenticated API Writes"
                stackId="api"
                radius={[0, 0, 0, 0]}
                maxBarSize={42}
              >
                {series.map((entry) => {
                  const barFill =
                    entry.totalApiCalls >= entry.dailyApiCap
                      ? '#DC2626'
                      : entry.totalApiCalls >= entry.warningThreshold
                        ? '#D97706'
                        : '#003087';
                  return <Cell key={entry.date} fill={barFill} />;
                })}
              </Bar>

              <Bar
                dataKey="webhookEvents"
                name="Webhook Events"
                stackId="api"
                fill="#F2A900"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Clean Unboxed Legend & Empty-Traffic Explanatory Note */}
        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#00205B]/75">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#003087]" aria-hidden="true" />
              <span>API Writes (Nominal)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#F2A900]" aria-hidden="true" />
              <span>Inbound Webhooks</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 border-t-2 border-dashed border-[#D97706]" aria-hidden="true" />
              <span>Warning Threshold ({warningPct}%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 border-t-2 border-dashed border-[#DC2626]" aria-hidden="true" />
              <span>DAILY_API_CALL_CAP</span>
            </span>
          </div>

          <p className="text-[11px] text-[#00205B]/65">
            {totalWindowCalls === 0
              ? 'No API writes recorded in this window yet; learner writes and webhook deliveries update this chart live.'
              : scaleMode === 'cap'
                ? 'Switch to Zoom Activity to inspect low-volume daily variations closely.'
                : 'Showing zoomed activity axis; switch to Cap Scale to inspect cap headroom.'}
          </p>
        </div>
      </div>
    </section>
  );
}
