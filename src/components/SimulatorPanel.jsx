import React from 'react';
import {
  Sliders,
  CloudFog,
  Sun,
  Cloud,
  TrainFront,
  Radio,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { FOG_DENSITY_LEVELS } from '../data/routes';

const QUICK_DELAYS = [0, 35, 75, 120, 165];

export default function SimulatorPanel({
  train1BaseDelay,
  onChangeTrain1Delay,
  fogDensityKey,
  onChangeFogDensity,
  train2Delayed60,
  onToggleTrain2Delay,
  onSimulateCheck,
  isSimulatingAws,
  onResetDefaults,
}) {
  const sliderPct = (train1BaseDelay / 180) * 100;

  return (
    <section
      id="step-simulate"
      className="scroll-mt-20 rounded-2xl border border-sky-500/30 bg-gradient-to-b from-slate-900/80 to-slate-950/90 p-5 backdrop-blur-xl shadow-[0_0_35px_rgba(14,165,233,0.12)]"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              STEP 02
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              <Zap className="h-3 w-3" />
              <span>Hackathon Live Simulator</span>
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-bold text-white sm:text-lg">
            Live Fog &amp; Delay Stress-Test Controls
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Adjust train delay, fog severity, or dual-delay edge case and watch Step 3 react immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDefaults}
            title="Reset simulator"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onSimulateCheck}
            disabled={isSimulatingAws}
            className={`group inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:text-sm transition-all ${
              isSimulatingAws
                ? 'cursor-wait border border-sky-400/40 bg-sky-500/25 text-sky-100'
                : 'bg-gradient-to-r from-sky-400 via-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_26px_rgba(56,189,248,0.45)] hover:brightness-110 active:scale-[0.99]'
            }`}
          >
            <Radio
              className={`h-4 w-4 ${isSimulatingAws ? 'animate-spin' : 'group-hover:animate-pulse'}`}
            />
            <span>
              {isSimulatingAws
                ? 'Running AWS Serverless Pipeline...'
                : 'Simulate AWS EventBridge Check'}
            </span>
          </button>
        </div>
      </div>

      {/* 3-Column Horizontal Controls Grid */}
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* 1. Train 1 Delay Slider */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <label
              htmlFor="train1-delay-slider"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-200"
            >
              <Sliders className="h-3.5 w-3.5 text-sky-400" />
              <span>Train 1 Delay Slider</span>
            </label>
            <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs font-bold text-sky-300">
              +{train1BaseDelay} mins
            </span>
          </div>

          <input
            id="train1-delay-slider"
            type="range"
            min={0}
            max={180}
            step={5}
            value={train1BaseDelay}
            onChange={(e) => onChangeTrain1Delay(Number(e.target.value))}
            className="fog-slider w-full"
            style={{
              background: `linear-gradient(to right, #38bdf8 0%, #38bdf8 ${sliderPct}%, #1e293b ${sliderPct}%, #1e293b 100%)`,
              borderRadius: '9999px',
              height: '8px',
            }}
          />

          <div className="mt-3 flex items-center justify-between gap-1.5">
            {QUICK_DELAYS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => onChangeTrain1Delay(val)}
                className={`font-mono-tech flex-1 rounded-full border py-1 text-[11px] font-medium transition ${
                  train1BaseDelay === val
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {val}m
              </button>
            ))}
          </div>
        </div>

        {/* 2. Fog Density Toggle */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <CloudFog className="h-3.5 w-3.5 text-cyan-400" />
              <span>Fog Density Toggle</span>
            </span>
            <span className="text-[11px] text-slate-400">
              Predictive Multiplier
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {Object.values(FOG_DENSITY_LEVELS).map((level) => {
              const active = fogDensityKey === level.id;
              const Icon =
                level.id === 'clear'
                  ? Sun
                  : level.id === 'moderate'
                    ? Cloud
                    : CloudFog;

              let activeStyle =
                'border-sky-400/60 bg-sky-500/20 text-sky-100';
              if (active && level.id === 'clear') {
                activeStyle =
                  'border-emerald-400/60 bg-emerald-500/20 text-emerald-200';
              } else if (active && level.id === 'moderate') {
                activeStyle =
                  'border-amber-400/60 bg-amber-500/20 text-amber-200';
              } else if (active && level.id === 'dense') {
                activeStyle =
                  'border-rose-400/60 bg-rose-500/20 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.2)]';
              }

              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => onChangeFogDensity(level.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition-all ${
                    active
                      ? activeStyle
                      : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-[11px] font-semibold leading-tight">
                    {level.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            {FOG_DENSITY_LEVELS[fogDensityKey].description}
          </p>
        </div>

        {/* 3. Train 2 Status (Dual-Delay Edge Case) */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <TrainFront className="h-3.5 w-3.5 text-cyan-400" />
              <span>Train 2 Status (Dual-Delay Edge Case)</span>
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onToggleTrain2Delay(false)}
              className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                !train2Delayed60
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              On Time
            </button>
            <button
              type="button"
              onClick={() => onToggleTrain2Delay(true)}
              className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                train2Delayed60
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              Also Delayed +60m
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            If Train 2 is also fog-delayed, your transfer window shifts &amp; may keep the connection safe.
          </p>
        </div>
      </div>
    </section>
  );
}
