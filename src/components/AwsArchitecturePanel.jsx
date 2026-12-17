import React, { useState } from 'react';
import {
  Radio,
  Cpu,
  Database,
  BellRing,
  Terminal,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Trash2,
  ArrowRight,
  Code2,
} from 'lucide-react';

const PIPELINE_STEPS = [
  {
    key: 'eventbridge',
    title: 'Amazon EventBridge',
    subtitle: '5-min Cron Polling & Fog Triggers',
    icon: Radio,
  },
  {
    key: 'lambda',
    title: 'AWS Lambda',
    subtitle: 'NTES Delay + Fog Risk Scoring',
    icon: Cpu,
  },
  {
    key: 'dynamodb',
    title: 'Amazon DynamoDB',
    subtitle: 'PNR State & Backup Seat Cache',
    icon: Database,
  },
  {
    key: 'sns',
    title: 'Amazon SNS',
    subtitle: 'SMS & Push Passenger Alerts',
    icon: BellRing,
  },
];

export default function AwsArchitecturePanel({
  awsActiveStep,
  logs,
  onClearLogs,
  activeRoute,
  evaluation,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('pipeline');
  const [copied, setCopied] = useState(false);

  const statePayload = {
    pnr: activeRoute.pnr,
    corridor: activeRoute.corridorName,
    fogDensity: evaluation.fog.label,
    train1: {
      number: activeRoute.train1.number,
      estArrival: evaluation.estArrival1,
      totalDelayMins: evaluation.totalTrain1Delay,
      fogCompoundingMins: evaluation.fogPenaltyMinutes,
    },
    transferStation: activeRoute.transfer.stationCode,
    remainingBufferMins: evaluation.remainingBuffer,
    train2: {
      number: activeRoute.train2.number,
      adjDeparture: evaluation.adjDeparture2,
      delayMins: evaluation.train2Delay,
    },
    riskAssessment: {
      level: evaluation.riskLevel,
      catchProbabilityPct: evaluation.catchProbability,
      tdrEligibleBefore4hChart: evaluation.tdr.eligibleFullProtection,
      protectedFareINR: evaluation.tdr.savedAmount,
    },
    awsPipeline: {
      eventBridgeRule: 'fog-mode-pnr-monitor-5m',
      lambdaRuntime: 'nodejs22.x',
      dynamoTable: 'FogModeConnections',
      snsTopicArn: 'arn:aws:sns:ap-south-1:94201841:fog-mode-alerts',
    },
  };

  const handleCopy = async () => {
    const text =
      activeTab === 'json'
        ? JSON.stringify(statePayload, null, 2)
        : logs
            .map((l) => `[${l.timestamp}] [${l.service}] ${l.message}`)
            .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const stepOrder = ['eventbridge', 'lambda', 'dynamodb', 'sns'];
  const activeIndex = stepOrder.indexOf(awsActiveStep);

  return (
    <section
      id="step-aws"
      className="scroll-mt-20 rounded-2xl border border-slate-800/90 bg-slate-900/65 backdrop-blur-xl shadow-xl"
    >
      {/* Collapsible Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-300">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">
                STEP 06
              </span>
              <h2 className="text-sm font-bold text-white sm:text-base">
                AWS Serverless Pipeline &amp; Live Telemetry
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Event-driven serverless telemetry reacting to simulator changes
            </p>
          </div>
          <span className="ml-1 rounded-full border border-slate-700 bg-slate-800 p-1 text-slate-300">
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </button>

        {isOpen && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-slate-800 bg-slate-950/80 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('pipeline')}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  activeTab === 'pipeline'
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Pipeline &amp; Console
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('json')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition ${
                  activeTab === 'json'
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code2 className="h-3 w-3" />
                <span>Live JSON State</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {activeTab === 'pipeline' && (
              <button
                type="button"
                onClick={onClearLogs}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="border-t border-slate-800/80 p-5 space-y-5">
          {/* Interactive Serverless Architecture Flow Diagram */}
          <div className="grid gap-3 md:grid-cols-4">
            {PIPELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCurrent = awsActiveStep === step.key;
              const isPassed = activeIndex > idx;

              return (
                <div key={step.key} className="relative flex items-center gap-2">
                  <div
                    className={`w-full rounded-xl border p-3.5 transition-all duration-300 ${
                      isCurrent
                        ? 'border-sky-400 bg-sky-500/15 shadow-[0_0_25px_rgba(56,189,248,0.3)] -translate-y-0.5'
                        : isPassed
                          ? 'border-emerald-500/45 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                          isCurrent
                            ? 'border-sky-400/50 bg-sky-400/20 text-sky-200'
                            : isPassed
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-800 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`font-mono-tech rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          isCurrent
                            ? 'bg-sky-400/20 text-sky-200 animate-pulse'
                            : isPassed
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isCurrent ? 'ACTIVE' : isPassed ? 'OK' : 'IDLE'}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {step.subtitle}
                    </p>
                  </div>

                  {idx < PIPELINE_STEPS.length - 1 && (
                    <div className="hidden md:flex items-center justify-center text-slate-600">
                      <ArrowRight
                        className={`h-4 w-4 transition-colors ${
                          isCurrent || isPassed ? 'text-sky-400' : 'text-slate-700'
                        }`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tab Content: Console Event Log or JSON Inspector */}
          {activeTab === 'pipeline' ? (
            <div className="rounded-xl border border-slate-800 bg-[#060A14] p-3.5">
              <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-mono-tech">
                  fog-mode-ap-south-1 // cloudwatch-stream
                </span>
                <span className="font-mono-tech">{logs.length} events</span>
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 font-mono-tech text-xs">
                {logs.length === 0 ? (
                  <p className="py-4 text-center text-slate-500">
                    Log stream cleared. Adjust simulator sliders or run an EventBridge check to emit events.
                  </p>
                ) : (
                  logs.map((entry) => {
                    const serviceColor =
                      entry.service === 'EventBridge'
                        ? 'text-sky-400'
                        : entry.service === 'Lambda'
                          ? 'text-amber-300'
                          : entry.service === 'DynamoDB'
                            ? 'text-cyan-300'
                            : entry.service === 'SNS'
                              ? 'text-rose-300'
                              : entry.service === 'Action'
                                ? 'text-emerald-300'
                                : 'text-slate-300';

                    return (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-baseline gap-x-2 rounded-lg bg-slate-900/40 px-2.5 py-1.5 leading-relaxed"
                      >
                        <span className="text-[11px] text-slate-500">
                          {entry.timestamp}
                        </span>
                        <span className={`font-bold ${serviceColor}`}>
                          [{entry.service}]
                        </span>
                        <span className="text-slate-200">{entry.message}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-800 bg-[#060A14] p-4 font-mono-tech text-xs leading-relaxed text-sky-200">
              {JSON.stringify(statePayload, null, 2)}
            </pre>
          )}
        </div>
      )}
    </section>
  );
}
