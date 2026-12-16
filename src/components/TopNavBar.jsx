import React from 'react';
import { TrainFront, CloudFog, Radio, Cpu, Database, BellRing, Snowflake } from 'lucide-react';

const AWS_NODES = [
  {
    key: 'eventbridge',
    name: 'EventBridge',
    idleStatus: 'Polling',
    activeStatus: 'Scanning...',
    icon: Radio,
  },
  {
    key: 'lambda',
    name: 'Lambda',
    idleStatus: 'Active',
    activeStatus: 'Computing...',
    icon: Cpu,
  },
  {
    key: 'dynamodb',
    name: 'DynamoDB',
    idleStatus: 'Synced',
    activeStatus: 'Updating...',
    icon: Database,
  },
  {
    key: 'sns',
    name: 'SNS',
    idleStatus: 'Ready',
    activeStatus: 'Alert Sent!',
    icon: BellRing,
  },
];

export default function TopNavBar({ awsActiveStep, fogDensityKey, riskTone }) {
  const isDense = fogDensityKey === 'dense';
  const alertPillColor =
    isDense || riskTone === 'red'
      ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
      : 'border-sky-400/35 bg-sky-500/15 text-sky-200 shadow-[0_0_20px_rgba(56,189,248,0.18)]';

  return (
    <header className="relative overflow-hidden border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-xl">
      {/* Subtle Winter Fog Mist Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-fog-slow absolute -top-16 -left-24 h-44 w-2/3 rounded-full bg-gradient-to-r from-sky-500/15 via-slate-300/10 to-transparent blur-3xl" />
        <div className="animate-fog-reverse absolute -top-12 right-0 h-40 w-1/2 rounded-full bg-gradient-to-l from-cyan-400/10 via-slate-400/10 to-transparent blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-400/30 to-transparent" />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Brand & Winter Fog Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/35 bg-gradient-to-br from-sky-500/25 via-slate-900 to-cyan-500/15 shadow-[0_0_24px_rgba(56,189,248,0.25)]">
              <TrainFront className="h-5 w-5 text-sky-300" />
              <CloudFog className="absolute -right-1 -bottom-1 h-4 w-4 text-cyan-200 drop-shadow" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  Fog Mode
                </h1>
                <span className="hidden rounded-full border border-slate-700/80 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-flex">
                  Smart Train Connection Protection
                </span>
              </div>
              <p className="text-xs font-medium tracking-wide text-sky-300/90">
                Predict. Alert. Protect.
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${alertPillColor}`}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
            </span>
            <Snowflake className="h-3.5 w-3.5" />
            <span>Winter Fog Alert Active</span>
          </div>
        </div>

        {/* Live AWS Serverless Pipeline Status Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {AWS_NODES.map((node, index) => {
            const Icon = node.icon;
            const isCurrent = awsActiveStep === node.key;
            const stepOrder = ['eventbridge', 'lambda', 'dynamodb', 'sns'];
            const currentIdx = stepOrder.indexOf(awsActiveStep);
            const isPassed = currentIdx > index;

            let pillClass =
              'border-slate-700/70 bg-slate-900/75 text-slate-300';
            let dotClass = 'bg-emerald-400';

            if (isCurrent) {
              pillClass =
                'border-sky-400/70 bg-sky-500/20 text-sky-100 shadow-[0_0_18px_rgba(56,189,248,0.45)] scale-[1.03]';
              dotClass = 'bg-sky-300 animate-ping';
            } else if (isPassed) {
              pillClass =
                'border-emerald-500/50 bg-emerald-500/15 text-emerald-200';
              dotClass = 'bg-emerald-400';
            }

            return (
              <div
                key={node.key}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-300 ${pillClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                <Icon className="h-3.5 w-3.5 opacity-90" />
                <span className="font-mono-tech">
                  {node.name}:{' '}
                  <span className="font-semibold">
                    {isCurrent
                      ? node.activeStatus
                      : isPassed
                        ? 'Done'
                        : node.idleStatus}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
