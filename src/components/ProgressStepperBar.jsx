import React from 'react';
import {
  MapPin,
  Sliders,
  Activity,
  BellRing,
  TrainFront,
  Cpu,
  Check,
} from 'lucide-react';

export default function ProgressStepperBar({
  activeStepId,
  onSelectStep,
  evaluation,
  hasSimulatedCheck,
  awsActiveStep,
}) {
  const isAtRisk = evaluation.riskLevel !== 'LOW RISK';

  const steps = [
    {
      id: 'step-journey',
      num: '1',
      label: 'Journey',
      icon: MapPin,
      completed: true,
      tone: 'sky',
    },
    {
      id: 'step-simulate',
      num: '2',
      label: 'Simulate Fog',
      icon: Sliders,
      completed: hasSimulatedCheck || isAtRisk,
      tone: 'sky',
    },
    {
      id: 'step-risk',
      num: '3',
      label: 'Risk Analysis',
      icon: Activity,
      completed: true,
      tone: evaluation.riskTone,
    },
    {
      id: 'step-alert',
      num: '4',
      label: 'Alert',
      icon: BellRing,
      completed: isAtRisk || hasSimulatedCheck,
      tone: isAtRisk ? evaluation.riskTone : 'slate',
    },
    {
      id: 'step-backups',
      num: '5',
      label: 'Backup & Book',
      icon: TrainFront,
      completed: isAtRisk,
      tone: isAtRisk ? 'sky' : 'slate',
    },
    {
      id: 'step-aws',
      num: '6',
      label: 'AWS Engine',
      icon: Cpu,
      completed: Boolean(awsActiveStep) || hasSimulatedCheck,
      tone: awsActiveStep ? 'sky' : 'slate',
    },
  ];

  const handleClick = (id) => {
    if (onSelectStep) onSelectStep(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Fog Mode Guided Demo Steps"
      className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCurrent = activeStepId === step.id;

          let pillClasses =
            'border-slate-800/90 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200';
          let badgeClasses = 'bg-slate-800 text-slate-400';

          if (isCurrent) {
            pillClasses =
              'border-sky-400/65 bg-sky-500/15 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.22)]';
            badgeClasses = 'bg-sky-400 text-slate-950';
          } else if (step.tone === 'red') {
            pillClasses =
              'border-rose-500/45 bg-rose-500/12 text-rose-200 hover:border-rose-400/60';
            badgeClasses = 'bg-rose-500/30 text-rose-200';
          } else if (step.tone === 'amber') {
            pillClasses =
              'border-amber-500/45 bg-amber-500/12 text-amber-200 hover:border-amber-400/60';
            badgeClasses = 'bg-amber-500/30 text-amber-200';
          } else if (step.tone === 'emerald') {
            pillClasses =
              'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/55';
            badgeClasses = 'bg-emerald-500/25 text-emerald-200';
          } else if (step.completed) {
            pillClasses =
              'border-sky-500/30 bg-slate-900/80 text-slate-200 hover:border-sky-400/50';
            badgeClasses = 'bg-sky-500/25 text-sky-200';
          }

          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                onClick={() => handleClick(step.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${pillClasses}`}
              >
                <span
                  className={`font-mono-tech flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${badgeClasses}`}
                >
                  {step.completed && !isCurrent ? (
                    <Check className="h-2.5 w-2.5" />
                  ) : (
                    step.num
                  )}
                </span>
                <Icon className="h-3.5 w-3.5 opacity-90" />
                <span>
                  {step.num}. {step.label}
                </span>
              </button>

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-px w-4 shrink-0 bg-slate-800 sm:inline-block"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
}
