import React from 'react';
import {
  Train,
  ArrowRight,
  Clock,
  CloudFog,
  Eye,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Ticket,
  Sparkles,
  Activity,
} from 'lucide-react';

const TONE_STYLES = {
  emerald: {
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    glow: 'border-emerald-500/35 shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    text: 'text-emerald-400',
    stroke: '#10b981',
    bgSoft: 'bg-emerald-500/10 border-emerald-500/25',
    icon: CheckCircle2,
  },
  amber: {
    badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    glow: 'border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.14)]',
    text: 'text-amber-400',
    stroke: '#f59e0b',
    bgSoft: 'bg-amber-500/10 border-amber-500/25',
    icon: AlertTriangle,
  },
  red: {
    badge: 'border-rose-500/45 bg-rose-500/15 text-rose-300',
    glow: 'border-rose-500/45 shadow-[0_0_35px_rgba(244,63,94,0.18)]',
    text: 'text-rose-400',
    stroke: '#f43f5e',
    bgSoft: 'bg-rose-500/10 border-rose-500/30',
    icon: ShieldAlert,
  },
};

export default function JourneyTracker({
  activeRoute,
  evaluation,
  train1BaseDelay,
  train2Delayed60,
}) {
  const tone = TONE_STYLES[evaluation.riskTone] || TONE_STYLES.emerald;
  const RiskIcon = tone.icon;

  // Radial gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (evaluation.catchProbability / 100) * circumference;

  return (
    <section id="step-risk" className="scroll-mt-20 space-y-4">
      {/* Step 03 Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
            STEP 03
          </span>
          <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
            <Activity className="h-4 w-4 text-sky-400" />
            <span>Live Timeline &amp; Predictive Risk Engine</span>
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1 text-xs text-slate-300">
          <Eye className="h-3.5 w-3.5 text-sky-400" />
          <span>{evaluation.fog.visibility}</span>
        </span>
      </div>

      {/* Visual Journey Timeline + Connection Risk Gauge */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Visual Journey Timeline Card */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 backdrop-blur-xl shadow-xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200">
              3-Stage Live Connection Timeline
            </h3>
            <span className="font-mono-tech text-[11px] text-slate-400">
              {activeRoute.train1.fromCode} → {activeRoute.transfer.stationCode} →{' '}
              {activeRoute.train2.toCode}
            </span>
          </div>

          <div className="space-y-3.5">
            {/* TRAIN 1 (INCOMING) */}
            <div className="relative rounded-xl border border-slate-800 bg-slate-950/75 p-4 transition-all">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
                    <Train className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Train 1 • Incoming
                      </span>
                      <span className="font-mono-tech rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                        {activeRoute.train1.platform}
                      </span>
                      <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                        {activeRoute.train1.coachClass} • {activeRoute.train1.quota || 'GN'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      <span className="font-mono-tech text-sky-300">
                        {activeRoute.train1.number}
                      </span>{' '}
                      {activeRoute.train1.name}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`font-mono-tech inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      evaluation.totalTrain1Delay === 0
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : evaluation.totalTrain1Delay <= 45
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                          : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {evaluation.totalTrain1Delay === 0
                      ? 'On Time'
                      : `+${evaluation.totalTrain1Delay} mins delay`}
                  </span>
                  {evaluation.fogPenaltyMinutes > 0 && (
                    <p className="mt-1 font-mono-tech text-[10px] text-slate-400">
                      ({train1BaseDelay}m current + {evaluation.fogPenaltyMinutes}m fog model)
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 p-2.5 text-xs">
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Route
                  </span>
                  <span className="font-mono-tech font-semibold text-slate-200">
                    {activeRoute.train1.fromCode} → {activeRoute.transfer.stationCode}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Sched. Arrival
                  </span>
                  <span className="font-mono-tech font-semibold text-slate-300">
                    {activeRoute.train1.scheduledArrival}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Est. Arrival
                  </span>
                  <span
                    className={`font-mono-tech font-bold ${
                      evaluation.totalTrain1Delay > 0 ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {evaluation.estArrival1}
                    {evaluation.estArrival1DayTag && (
                      <sup className="ml-0.5 text-[10px]">
                        {evaluation.estArrival1DayTag}
                      </sup>
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-400">
                <CloudFog className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span>
                  Fog Corridor: <strong className="text-slate-200">{activeRoute.fogHotspot}</strong>{' '}
                  • {evaluation.fog.label}
                </span>
              </div>
            </div>

            {/* TRANSFER BUFFER ZONE */}
            <div
              className={`relative rounded-xl border p-3.5 transition-all ${tone.bgSoft}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    Transfer Buffer Zone • {activeRoute.transfer.stationName} (
                    {activeRoute.transfer.stationCode})
                  </span>
                  <p className="text-xs text-slate-400">
                    {activeRoute.transfer.platformNote} • Min Required:{' '}
                    <span className="font-mono-tech font-semibold text-slate-200">
                      {activeRoute.transfer.minTransferMinutes} mins
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-wide text-slate-400">
                    Actual Remaining Buffer
                  </span>
                  <span className={`font-mono-tech text-lg font-extrabold ${tone.text}`}>
                    {evaluation.remainingBuffer >= 0
                      ? `+${evaluation.remainingBuffer} mins`
                      : `${evaluation.remainingBuffer} mins`}
                  </span>
                </div>
              </div>

              {/* Visual Buffer Bar */}
              <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-300">
                <span className="font-mono-tech">
                  Gap: {evaluation.actualTransferWindow}m
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900/90">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      evaluation.riskTone === 'emerald'
                        ? 'bg-emerald-400'
                        : evaluation.riskTone === 'amber'
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                    }`}
                    style={{
                      width: `${Math.max(
                        6,
                        Math.min(100, ((evaluation.remainingBuffer + 30) / 80) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <span className="font-mono-tech">
                  Req: {activeRoute.transfer.minTransferMinutes}m
                </span>
              </div>
            </div>

            {/* TRAIN 2 (CONNECTING) */}
            <div className="relative rounded-xl border border-slate-800 bg-slate-950/75 p-4 transition-all">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/15 text-cyan-300">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Train 2 • Connecting
                      </span>
                      <span className="font-mono-tech rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                        {activeRoute.train2.platform}
                      </span>
                      <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                        {activeRoute.train2.coachClass} • {activeRoute.train2.quota || 'GN'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      <span className="font-mono-tech text-cyan-300">
                        {activeRoute.train2.number}
                      </span>{' '}
                      {activeRoute.train2.name}
                    </p>
                  </div>
                </div>

                <span
                  className={`font-mono-tech inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    train2Delayed60
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {train2Delayed60 ? 'Delayed +60 mins' : 'Running On Time'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 p-2.5 text-xs">
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Route
                  </span>
                  <span className="font-mono-tech font-semibold text-slate-200">
                    {activeRoute.transfer.stationCode} → {activeRoute.train2.toCode}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Sched. Departure
                  </span>
                  <span className="font-mono-tech font-semibold text-slate-300">
                    {activeRoute.train2.scheduledDeparture}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-slate-400">
                    Adjusted Dep.
                  </span>
                  <span
                    className={`font-mono-tech font-bold ${
                      train2Delayed60 ? 'text-amber-300' : 'text-slate-100'
                    }`}
                  >
                    {evaluation.adjDeparture2}
                    {evaluation.adjDeparture2DayTag && (
                      <sup className="ml-0.5 text-[10px]">
                        {evaluation.adjDeparture2DayTag}
                      </sup>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Connection Risk Gauge / Card */}
        <div
          className={`xl:col-span-5 flex flex-col justify-between rounded-2xl border bg-slate-900/65 p-5 backdrop-blur-xl transition-all duration-300 ${tone.glow}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Radial Connection Risk Gauge
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${tone.badge}`}
              >
                <RiskIcon className="h-3.5 w-3.5" />
                {evaluation.riskLevel}
              </span>
            </div>

            {/* Circular Gauge */}
            <div className="my-5 flex flex-col items-center justify-center">
              <div className="relative flex h-40 w-40 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="rgba(30, 41, 59, 0.9)"
                    strokeWidth="11"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke={tone.stroke}
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{
                      transition:
                        'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease',
                      filter: `drop-shadow(0 0 8px ${tone.stroke}66)`,
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Catch Odds
                  </span>
                  <span
                    className={`font-mono-tech text-4xl font-extrabold ${tone.text}`}
                  >
                    {evaluation.catchProbability}%
                  </span>
                </div>
              </div>
            </div>

            {/* Smart Insight Box */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Predictive Insight</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {evaluation.insight}
              </p>
            </div>
          </div>

          {/* Chart Prep & Fare Protection Footer */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="h-3.5 w-3.5 text-sky-400" />
                <span>IRCTC 4h Chart Prep</span>
              </div>
              <p className="font-mono-tech mt-1 font-bold text-slate-100">
                {evaluation.tdr.hoursBeforeChart}h left
              </p>
              <p
                className={`mt-0.5 text-[10px] font-medium ${
                  evaluation.tdr.eligibleFullProtection
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {evaluation.tdr.eligibleFullProtection
                  ? 'Before 4h cutoff ✓'
                  : 'Inside 4h window'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Ticket className="h-3.5 w-3.5 text-emerald-400" />
                <span>Fare at Stake</span>
              </div>
              <p className="font-mono-tech mt-1 font-bold text-slate-100">
                ₹{evaluation.tdr.originalFare.toLocaleString('en-IN')}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-sky-300">
                Protect ₹{evaluation.tdr.savedAmount.toLocaleString('en-IN')} via TDR
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
