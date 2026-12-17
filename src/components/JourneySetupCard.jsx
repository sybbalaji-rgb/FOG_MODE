import React, { useState } from 'react';
import { MapPin, SlidersHorizontal } from 'lucide-react';
import { PRESET_ROUTES } from '../data/routes';

export default function JourneySetupCard({
  selectedPresetId,
  onSelectPreset,
  isCustomMode,
  onToggleCustomMode,
  activeRoute,
  onSaveCustomRoute,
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
    <section
      id="step-journey"
      className="scroll-mt-20 rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 backdrop-blur-xl shadow-xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              STEP 01
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
              <MapPin className="h-3.5 w-3.5" />
              <span>Journey Registration &amp; Setup</span>
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-bold text-white sm:text-lg">
              {activeRoute.train1.fromCode} → {activeRoute.transfer.stationCode} →{' '}
              {activeRoute.train2.toCode}
            </h2>
            <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-800/90 px-2.5 py-0.5 text-xs text-slate-300">
              PNR {activeRoute.pnr}
            </span>
            <span className="hidden text-xs text-slate-400 md:inline">
              • {activeRoute.corridorName}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            isCustomMode ? onToggleCustomMode(false) : handleOpenCustom()
          }
          className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:self-auto ${
            isCustomMode
              ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
              : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{isCustomMode ? 'Viewing Custom Form' : 'Custom Route'}</span>
        </button>
      </div>

      {/* Preset Route Selector Pills */}
      <div className="mt-3.5 flex flex-wrap gap-2">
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
              Train 1 No. &amp; Name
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
              Transfer Code &amp; Min Buffer (m)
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
              Train 2 No., Dest &amp; Sched. Dep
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
    </section>
  );
}
