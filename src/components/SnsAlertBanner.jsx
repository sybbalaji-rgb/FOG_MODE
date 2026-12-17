import React from 'react';
import {
  BellRing,
  MessageSquare,
  Smartphone,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ArrowDown,
  Maximize2,
} from 'lucide-react';

export default function SnsAlertBanner({
  activeRoute,
  evaluation,
  alternatives,
  onOpenModal,
  onScrollToBackups,
}) {
  const isSafe = evaluation.riskLevel === 'LOW RISK';
  const isCritical = evaluation.riskLevel === 'CRITICAL RISK';
  const topAlt = alternatives[0];
  const bufferLabel =
    evaluation.remainingBuffer >= 0
      ? `+${evaluation.remainingBuffer}m`
      : `${evaluation.remainingBuffer}m`;

  const smsPreview = isSafe
    ? `[FOG MODE] PNR ${activeRoute.pnr}: Connection at ${activeRoute.transfer.stationCode} is SAFE (${evaluation.catchProbability}% catch odds, buffer ${bufferLabel}). Train ${activeRoute.train2.number} dep ${evaluation.adjDeparture2}.`
    : `[FOG MODE ${isCritical ? 'CRITICAL' : 'ALERT'}] PNR ${activeRoute.pnr}: Train ${activeRoute.train1.number} +${evaluation.totalTrain1Delay}m (${evaluation.fog.label}). Buffer at ${activeRoute.transfer.stationCode}: ${bufferLabel}. Top Alt: ${topAlt ? `${topAlt.trainNumber} (${topAlt.departureTime}, ${topAlt.availability})` : 'See options'} | TDR ₹${evaluation.tdr.savedAmount} protected.`;

  return (
    <section
      id="step-alert"
      className={`scroll-mt-20 rounded-2xl border p-5 backdrop-blur-xl transition-all duration-300 ${
        isSafe
          ? 'border-emerald-500/30 bg-slate-900/55'
          : isCritical
            ? 'border-rose-500/50 bg-gradient-to-r from-rose-500/12 via-slate-900/85 to-slate-900/80 shadow-[0_0_32px_rgba(244,63,94,0.16)]'
            : 'border-amber-500/45 bg-gradient-to-r from-amber-500/12 via-slate-900/85 to-slate-900/80 shadow-[0_0_28px_rgba(245,158,11,0.14)]'
      }`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              STEP 04
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                isSafe
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : isCritical
                    ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                    : 'border-amber-500/45 bg-amber-500/15 text-amber-300'
              }`}
            >
              {isSafe ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : isCritical ? (
                <ShieldAlert className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              <span>
                {isSafe
                  ? 'AWS SNS Alert Standing By'
                  : `AWS SNS Alert Dispatched • ${evaluation.riskLevel}`}
              </span>
            </span>
            <span className="font-mono-tech text-[11px] text-slate-400">
              Target: {activeRoute.passengerPhone}
            </span>
          </div>

          <h2 className="text-base font-bold text-white sm:text-lg">
            {isSafe
              ? 'No Disruption Alert Needed — Passenger Remains Protected'
              : `Proactive SMS & Push Alert Sent Before ${activeRoute.train2.number} Chart Prep`}
          </h2>

          {/* Inline SMS / Push Preview Strip */}
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300">
              {isSafe ? (
                <Smartphone className="h-3.5 w-3.5" />
              ) : (
                <MessageSquare className="h-3.5 w-3.5" />
              )}
            </div>
            <p className="font-mono-tech text-xs leading-relaxed text-slate-200">
              {smsPreview}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenModal}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              isSafe
                ? 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400/50 hover:text-white'
                : 'bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)] hover:brightness-110'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            <span>Open Full SNS Alert Modal</span>
            <Maximize2 className="h-3 w-3" />
          </button>

          {!isSafe && (
            <button
              type="button"
              onClick={onScrollToBackups}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white"
            >
              <span>View Backup Options</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
