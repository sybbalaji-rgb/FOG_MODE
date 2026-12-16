import React from 'react';
import {
  BellRing,
  MessageSquare,
  Smartphone,
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';

export default function SnsAlertModal({
  isOpen,
  onClose,
  activeRoute,
  evaluation,
  alternatives,
  onViewAlternatives,
}) {
  if (!isOpen) return null;

  const topAlt = alternatives[0];
  const isSafe = evaluation.riskLevel === 'LOW RISK';
  const isCritical = evaluation.riskLevel === 'CRITICAL RISK';

  const statusEmoji = isSafe ? 'SAFE' : isCritical ? 'CRITICAL' : 'AT RISK';
  const bufferLabel =
    evaluation.remainingBuffer >= 0
      ? `+${evaluation.remainingBuffer}m`
      : `${evaluation.remainingBuffer}m`;

  const smsText = isSafe
    ? `[FOG MODE] PNR ${activeRoute.pnr}: Connection at ${activeRoute.transfer.stationCode} is SAFE (${evaluation.catchProbability}% odds, buffer ${bufferLabel}). Train ${activeRoute.train2.number} dep ${evaluation.adjDeparture2}.`
    : `[FOG MODE ALERT - ${statusEmoji}] PNR ${activeRoute.pnr}: Train ${activeRoute.train1.number} delayed +${evaluation.totalTrain1Delay}m (${evaluation.fog.label}). Buffer at ${activeRoute.transfer.stationCode}: ${bufferLabel}. Alt: ${topAlt ? `${topAlt.trainNumber} (${topAlt.departureTime}, ${topAlt.availability})` : 'Check app'} | TDR eligible: ₹${evaluation.tdr.savedAmount} protected.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Simulated AWS SNS Passenger Alert"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-sky-500/40 bg-[#0E172A] p-5 shadow-[0_0_50px_rgba(14,165,233,0.28)]">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/20 text-sky-300">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-sky-400">
                AWS SNS Dispatch Confirmed
              </span>
              <h3 className="text-base font-bold text-white">
                Passenger Alert Simulation
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 transition hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Push Notification Card */}
        <div className="mt-4 rounded-xl border border-slate-700/80 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Smartphone className="h-3.5 w-3.5 text-sky-400" />
              <span>Push Notification • Fog Mode App</span>
            </span>
            <span className="font-mono-tech">now</span>
          </div>

          <div className="mt-2 flex items-start gap-2.5">
            {isSafe ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : isCritical ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            )}
            <div>
              <p className="text-xs font-bold text-white">
                {isSafe
                  ? `Connection Safe at ${activeRoute.transfer.stationCode} (${evaluation.catchProbability}% Catch Odds)`
                  : `${evaluation.riskLevel}: ${activeRoute.transfer.stationCode} Buffer Dropped to ${bufferLabel}`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {evaluation.insight}
              </p>
            </div>
          </div>
        </div>

        {/* SMS Preview Card */}
        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/90 p-3.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>AWS SNS SMS • To {activeRoute.passengerPhone}</span>
            </span>
            <span className="font-mono-tech text-slate-500">Sender: VM-FOGMOD</span>
          </div>
          <p className="font-mono-tech mt-2 rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5 text-[11px] leading-relaxed text-slate-200">
            {smsText}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            Dismiss
          </button>
          {!isSafe && (
            <button
              type="button"
              onClick={onViewAlternatives}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)] hover:bg-sky-300"
            >
              <span>Inspect Backup Trains &amp; TDR</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
