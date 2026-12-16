import React, { useState } from 'react';
import {
  Train,
  ArrowRight,
  Clock,
  CloudFog,
  Eye,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  SlidersHorizontal,
  MapPin,
  Ticket,
  Sparkles,
} from 'lucide-react';
import { PRESET_ROUTES } from '../data/routes';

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
  selectedPresetId,
  onSelectPreset,
  isCustomMode,
  onToggleCustomMode,
  activeRoute,
  onSaveCustomRoute,
  evaluation,
  train1BaseDelay,
  train2Delayed60,
}) {
  const [customDraft, setCustomDraft] = useState({
    pnr: activeRoute.pnr,
    fogHotspot: activeRoute.fogHotspot,
    train1Number: activeRoute.train1.number,
    train1Name: activeRoute.train1.name,
    train1From: activeRoute.train1.fromCode,
    train1Arr: activeRoute.train1.scheduledArrival,
    transferCode: activeRoute.transfer.stationCode,
    transferName: activeRoute.transfer.stationName,
    minTransfer: activeRoute.transfer.minTransferMinutes,
    train2Number: activeRoute.train2.number,
    train2Name: activeRoute.train2.name,
    train2To: activeRoute.train2.toCode,
    train2Dep: activeRoute.train2.scheduledDeparture,
  });

  const tone = TONE_STYLES[evaluation.riskTone] || TONE_STYLES.emerald;
  const RiskIcon = tone.icon;

  // Radial gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (evaluation.catchProbability / 100) * circumference;

  const handleOpenCustom = () => {
    setCustomDraft({
      pnr: activeRoute.pnr,
      fogHotspot: activeRoute.fogHotspot,
      train1Number: activeRoute.train1.number,
      train1Name: activeRoute.train1.name,
      train1From: activeRoute.train1.fromCode,
      train1Arr: activeRoute.train1.scheduledArrival,
      transferCode: activeRoute.transfer.stationCode,
      transferName: activeRoute.transfer.stationName,
      minTransfer: activeRoute.transfer.minTransferMinutes,
      train2Number: activeRoute.train2.number,
      train2Name: activeRoute.train2.name,
      train2To: activeRoute.train2.toCode,
      train2Dep: activeRoute.train2.scheduledDeparture,
    });
    onToggleCustomMode(true);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    onSaveCustomRoute(customDraft);
  };

  return (
    <section className="space-y-5">
      {/* Journey Setup Header Card */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 backdrop-blur-xl shadow-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
              <MapPin className="h-3.5 w-3.5" />
              <span>Journey Setup & Active Connection</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-bold text-white sm:text-lg">
                {activeRoute.train1.fromCode} → {activeRoute.transfer.stationCode} →{' '}
                {activeRoute.train2.toCode}
              </h2>
              <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-300">
                PNR {activeRoute.pnr}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                isCustomMode ? onToggleCustomMode(false) : handleOpenCustom()
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isCustomMode
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                  : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{isCustomMode ? 'Viewing Custom Form' : 'Custom Route'}</span>
            </button>
          </div>
        </div>

        {/* Preset Route Selector Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESET_ROUTES.map((preset) => {
            const isSelected = !isCustomMode && selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`rounded-full border px-3.5 py-1.5 text-left text-xs font-medium transition-all ${
                  isSelected
                    ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Collapsible Custom Route Editor */}
        {isCustomMode && (
          <form
            onSubmit={handleCustomSubmit}
            className="mt-4 grid gap-3 rounded-xl border border-sky-500/25 bg-slate-950/70 p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Train 1 No. & Name
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={customDraft.train1Number}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train1Number: e.target.value }))
                  }
                  placeholder="12309"
                  className="font-mono-tech w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={customDraft.train1Name}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train1Name: e.target.value }))
                  }
                  placeholder="Rajdhani Exp"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Origin → Sched. Arrival
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={customDraft.train1From}
                  onChange={(e) =>
                    setCustomDraft((d) => ({
                      ...d,
                      train1From: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="PNBE"
                  className="font-mono-tech w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs uppercase text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="time"
                  required
                  value={customDraft.train1Arr}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train1Arr: e.target.value }))
                  }
                  className="font-mono-tech w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Transfer Code & Min Buffer (m)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={customDraft.transferCode}
                  onChange={(e) =>
                    setCustomDraft((d) => ({
                      ...d,
                      transferCode: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="NDLS"
                  className="font-mono-tech w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs uppercase text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="number"
                  min={5}
                  max={90}
                  required
                  value={customDraft.minTransfer}
                  onChange={(e) =>
                    setCustomDraft((d) => ({
                      ...d,
                      minTransfer: Number(e.target.value),
                    }))
                  }
                  className="font-mono-tech w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Train 2 No., Dest & Sched. Dep
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={customDraft.train2Number}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train2Number: e.target.value }))
                  }
                  placeholder="12011"
                  className="font-mono-tech w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={customDraft.train2To}
                  onChange={(e) =>
                    setCustomDraft((d) => ({
                      ...d,
                      train2To: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="CDG"
                  className="font-mono-tech w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs uppercase text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="time"
                  required
                  value={customDraft.train2Dep}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train2Dep: e.target.value }))
                  }
                  className="font-mono-tech w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={customDraft.pnr}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, pnr: e.target.value }))
                  }
                  placeholder="PNR Number"
                  className="font-mono-tech w-36 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={customDraft.train2Name}
                  onChange={(e) =>
                    setCustomDraft((d) => ({ ...d, train2Name: e.target.value }))
                  }
                  placeholder="Train 2 Name"
                  className="w-48 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleCustomMode(false)}
                  className="rounded-full border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-sky-500 px-4 py-1.5 text-xs font-semibold text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)] hover:bg-sky-400"
                >
                  Apply Custom Journey
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Visual Journey Timeline + Connection Risk Gauge */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Visual Journey Timeline Card */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 backdrop-blur-xl shadow-xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Live Connection Timeline
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300">
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              <span>{evaluation.fog.visibility}</span>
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
                    <div className="flex items-center gap-2">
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
                <CloudFog className="h-3.5 w-3.5 text-sky-400 shrink-0" />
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
                    <div className="flex items-center gap-2">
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
                Connection Risk Engine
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
                      transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease',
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
                <span>Predictive AI Insight</span>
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
                <span>Chart Prep Window</span>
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
