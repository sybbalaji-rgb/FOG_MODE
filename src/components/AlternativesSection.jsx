import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowUpRight,
  TrainFront,
  Route,
  ReceiptIndianRupee,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import { IRCTC_WEB_URL } from '../utils/bookingRedirect';

export default function AlternativesSection({
  activeRoute,
  alternatives,
  evaluation,
  onBookRailOne,
  onOpenIrctcWeb,
  onOpenTdrPortal,
  tdrClaimedRef,
  onClaimTdr,
}) {
  const isAtRisk = evaluation.riskLevel !== 'LOW RISK';
  const [forceShowWhenSafe, setForceShowWhenSafe] = useState(false);

  const showExpanded = isAtRisk || forceShowWhenSafe;
  const alt1 = alternatives[0];
  const alt2 = alternatives[1];
  const fromCode = activeRoute.transfer.stationCode;
  const toCode = activeRoute.train2.toCode;

  return (
    <section
      id="step-backups"
      className={`scroll-mt-20 rounded-2xl border p-5 backdrop-blur-xl transition-all duration-300 ${
        isAtRisk
          ? evaluation.riskTone === 'red'
            ? 'border-rose-500/45 bg-slate-900/75 shadow-[0_0_35px_rgba(244,63,94,0.14)]'
            : 'border-amber-500/40 bg-slate-900/75 shadow-[0_0_30px_rgba(245,158,11,0.12)]'
          : 'border-slate-800/70 bg-slate-900/45 opacity-90'
      }`}
    >
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              STEP 05
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                isAtRisk
                  ? evaluation.riskTone === 'red'
                    ? 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                    : 'border-amber-500/45 bg-amber-500/15 text-amber-300'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>
                {isAtRisk
                  ? 'Proactive Protection Triggered'
                  : 'Connection safe — backups unlock automatically if risk rises'}
              </span>
            </span>
            <span className="text-xs text-slate-400">
              CRIS RailOne Super App &amp; Official IRCTC Portal
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-white">
            Backup Options &amp; RailOne / TDR Action
          </h2>
        </div>

        {!isAtRisk && (
          <button
            type="button"
            onClick={() => setForceShowWhenSafe((v) => !v)}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-700 bg-slate-800/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <span>
              {forceShowWhenSafe ? 'Hide Backup Options' : 'Preview Backup Options'}
            </span>
            {forceShowWhenSafe ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {!showExpanded && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs text-emerald-200/90">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              Your current connection at{' '}
              <strong className="font-mono-tech">{fromCode}</strong> is safe (+
              {evaluation.remainingBuffer} mins buffer). Drag the delay slider or
              enable Fog in the Simulator to auto-activate ranked backup options.
            </span>
          </div>
        </div>
      )}

      {showExpanded && (
        <div className="mt-5 space-y-5">
          {/* 3 Ranked Backup Cards */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Option 1 & Option 2: Train Alternatives */}
            {[alt1, alt2].map((alt, idx) => {
              if (!alt) return null;
              const Icon = idx === 0 ? TrainFront : Route;

              return (
                <div
                  key={alt.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-4 transition-all hover:border-sky-500/40 hover:shadow-[0_0_24px_rgba(56,189,248,0.12)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                        <Icon className="h-3 w-3" />
                        <span>
                          #{alt.rank} {alt.type}
                        </span>
                      </span>

                      <span
                        className={`font-mono-tech rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          alt.availabilityTone === 'emerald'
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {alt.availability}
                      </span>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-white">
                      <span className="font-mono-tech text-sky-300">
                        {alt.trainNumber}
                      </span>{' '}
                      {alt.trainName}
                    </h3>

                    {/* Class, Quota & Platform Badges */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                        Class: {alt.coachClass}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          (alt.quota || '').includes('Tatkal')
                            ? 'border-sky-500/35 bg-sky-500/10 text-sky-300'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {alt.quota || 'GN'}
                      </span>
                      <span className="font-mono-tech rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                        {alt.platform || 'PF 4'}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">{alt.routeNote}</p>

                    <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 p-2.5 text-xs">
                      <div>
                        <span className="block text-[10px] uppercase text-slate-400">
                          Departs
                        </span>
                        <span className="font-mono-tech font-bold text-slate-100">
                          {alt.departureTime}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-400">
                          Duration
                        </span>
                        <span className="font-mono-tech font-semibold text-slate-300">
                          {alt.duration}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-slate-400">
                          Fare ({alt.coachClass})
                        </span>
                        <span className="font-mono-tech font-bold text-emerald-300">
                          ₹{alt.fare.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* RailOne Primary + IRCTC Web Secondary */}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onBookRailOne(alt)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-sky-400 to-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.3)] transition hover:brightness-110"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Book on RailOne ↗</span>
                    </button>

                    <a
                      href={IRCTC_WEB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onOpenIrctcWeb(alt)}
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
                    >
                      <span>IRCTC Web</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}

            {/* Option 3: IRCTC TDR Refund & Rebook Action */}
            <div
              className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                tdrClaimedRef
                  ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.16)]'
                  : 'border-amber-500/35 bg-gradient-to-b from-amber-500/10 to-slate-950/85'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                    <ReceiptIndianRupee className="h-3 w-3" />
                    <span>#3 IRCTC TDR &amp; Rebook</span>
                  </span>

                  <span
                    className={`font-mono-tech rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      evaluation.tdr.eligibleFullProtection
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {evaluation.tdr.eligibleFullProtection
                      ? 'PRE-CHART WINDOW'
                      : 'LATE WINDOW'}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold text-white">
                  {evaluation.tdr.eligibleFullProtection
                    ? 'Zero-Penalty TDR Fare Protection'
                    : 'Partial TDR Protection Available'}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {evaluation.tdr.eligibleFullProtection ? (
                    <>
                      Alert fired{' '}
                      <strong className="font-mono-tech text-emerald-300">
                        {evaluation.tdr.hoursBeforeChart}h before
                      </strong>{' '}
                      the 4-hour Chart Preparation cutoff for{' '}
                      <span className="font-mono-tech">
                        {activeRoute.train2.number}
                      </span>
                      . File TDR now to avoid cancellation penalties.
                    </>
                  ) : (
                    <>
                      Train 2 is{' '}
                      <strong className="font-mono-tech text-amber-300">
                        {evaluation.tdr.hoursBeforeChart}h
                      </strong>{' '}
                      from departure (inside the 4h chart window). Automated
                      fog-delay TDR still protects eligible refund value.
                    </>
                  )}
                </p>

                <div className="mt-3.5 rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Protected Refund Value</span>
                    <span className="font-mono-tech text-sm font-extrabold text-emerald-300">
                      ₹{evaluation.tdr.savedAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3 text-sky-400" />
                    <span>Reason: Connecting Train Late due to Fog</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {tdrClaimedRef ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-center text-xs text-emerald-200">
                    <div className="flex items-center justify-center gap-1.5 font-bold">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      <span>TDR Claimed • Fare Protected</span>
                    </div>
                    <p className="font-mono-tech mt-0.5 text-[11px] text-emerald-300">
                      Ref: {tdrClaimedRef}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onClaimTdr}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.3)] transition hover:bg-amber-300"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Claim TDR / Protect Fare</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenTdrPortal}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
                >
                  <span>One-Click TDR Refund Portal</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/75">
            <div className="flex items-center justify-between border-b border-slate-800/90 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Connection Comparison Matrix
              </h3>
              <span className="text-[11px] text-slate-400">
                Live fares, class/quota &amp; one-click booking
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/70 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-2.5 font-semibold">Option / Train</th>
                    <th className="px-4 py-2.5 font-semibold">Departure</th>
                    <th className="px-4 py-2.5 font-semibold">Arrival</th>
                    <th className="px-4 py-2.5 font-semibold">Seat Availability</th>
                    <th className="px-4 py-2.5 font-semibold">Fare (₹)</th>
                    <th className="px-4 py-2.5 font-semibold">Risk Score</th>
                    <th className="px-4 py-2.5 font-semibold text-right">
                      Booking Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {/* Original Connection Row */}
                  <tr className="bg-slate-950/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                          Original
                        </span>
                        <div>
                          <p className="font-semibold text-white">
                            <span className="font-mono-tech text-slate-300">
                              {activeRoute.train2.number}
                            </span>{' '}
                            {activeRoute.train2.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {fromCode} → {toCode} • {activeRoute.train2.platform} •{' '}
                            {activeRoute.train2.coachClass}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono-tech px-4 py-3 font-semibold text-slate-200">
                      {evaluation.adjDeparture2}
                      {evaluation.train2Delay > 0 && (
                        <span className="ml-1 text-[10px] text-amber-400">
                          (+{evaluation.train2Delay}m)
                        </span>
                      )}
                    </td>
                    <td className="font-mono-tech px-4 py-3 text-slate-300">
                      {activeRoute.train2.scheduledArrival}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono-tech rounded-full border border-sky-500/35 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                        BOOKED ({activeRoute.train2.coachClass})
                      </span>
                    </td>
                    <td className="font-mono-tech px-4 py-3 font-semibold text-slate-200">
                      ₹{evaluation.tdr.originalFare.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-mono-tech inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          evaluation.riskTone === 'emerald'
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : evaluation.riskTone === 'amber'
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                              : 'border-rose-500/45 bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        <AlertCircle className="h-3 w-3" />
                        {100 - evaluation.catchProbability}/100 ({evaluation.riskLevel})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={onOpenTdrPortal}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/20"
                      >
                        <span>TDR Portal</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>

                  {/* Alternative Rows */}
                  {[alt1, alt2].map((alt) => {
                    if (!alt) return null;
                    return (
                      <tr
                        key={alt.id}
                        className="transition-colors hover:bg-slate-900/50"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                              Alt #{alt.rank}
                            </span>
                            <div>
                              <p className="font-semibold text-white">
                                <span className="font-mono-tech text-sky-300">
                                  {alt.trainNumber}
                                </span>{' '}
                                {alt.trainName}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {alt.coachClass} • {alt.quota || 'GN'} •{' '}
                                {alt.platform || 'PF 4'} • {alt.duration}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="font-mono-tech px-4 py-3 font-semibold text-slate-100">
                          {alt.departureTime}
                        </td>
                        <td className="font-mono-tech px-4 py-3 text-slate-300">
                          {alt.arrivalTime}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-mono-tech rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              alt.availabilityTone === 'emerald'
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {alt.availability}
                          </span>
                        </td>
                        <td className="font-mono-tech px-4 py-3 font-bold text-emerald-300">
                          ₹{alt.fare.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono-tech inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            {alt.riskScore}/100 (LOW RISK)
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onBookRailOne(alt)}
                              className="inline-flex items-center gap-1 rounded-full bg-sky-400/90 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-sky-300"
                            >
                              <span>Book on RailOne ↗</span>
                            </button>
                            <a
                              href={IRCTC_WEB_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onOpenIrctcWeb(alt)}
                              className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-sky-400/50 hover:text-white"
                            >
                              <span>IRCTC Web</span>
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
