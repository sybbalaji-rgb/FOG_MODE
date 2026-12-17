import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import TopNavBar from './components/TopNavBar';
import ProgressStepperBar from './components/ProgressStepperBar';
import JourneySetupCard from './components/JourneySetupCard';
import SimulatorPanel from './components/SimulatorPanel';
import JourneyTracker from './components/JourneyTracker';
import SnsAlertBanner from './components/SnsAlertBanner';
import AlternativesSection from './components/AlternativesSection';
import AwsArchitecturePanel from './components/AwsArchitecturePanel';
import SnsAlertModal from './components/SnsAlertModal';
import { PRESET_ROUTES } from './data/routes';
import {
  buildCustomAlternatives,
  evaluateConnectionRisk,
} from './utils/riskEngine';
import {
  launchRailOneBooking,
  launchTdrRefundPortal,
} from './utils/bookingRedirect';

function nowTimestamp() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

const STEP_SECTION_IDS = [
  'step-journey',
  'step-simulate',
  'step-risk',
  'step-alert',
  'step-backups',
  'step-aws',
];

export default function App() {
  const [selectedPresetId, setSelectedPresetId] = useState(PRESET_ROUTES[0].id);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customRoute, setCustomRoute] = useState(null);

  // Simulator controls
  const [train1BaseDelay, setTrain1BaseDelay] = useState(20);
  const [fogDensityKey, setFogDensityKey] = useState('moderate');
  const [train2Delayed60, setTrain2Delayed60] = useState(false);

  // Interactive demo feedback states
  const [activeStepId, setActiveStepId] = useState('step-journey');
  const [hasSimulatedCheck, setHasSimulatedCheck] = useState(false);
  const [awsActiveStep, setAwsActiveStep] = useState(null);
  const [isSimulatingAws, setIsSimulatingAws] = useState(false);
  const [snsModalOpen, setSnsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [tdrClaimedRef, setTdrClaimedRef] = useState(null);

  const timersRef = useRef([]);
  const toastTimerRef = useRef(null);
  const isFirstRender = useRef(true);

  const activeRoute = useMemo(() => {
    if (isCustomMode && customRoute) {
      return customRoute;
    }
    return (
      PRESET_ROUTES.find((r) => r.id === selectedPresetId) || PRESET_ROUTES[0]
    );
  }, [isCustomMode, customRoute, selectedPresetId]);

  const evaluation = useMemo(
    () =>
      evaluateConnectionRisk({
        route: activeRoute,
        train1BaseDelay,
        fogDensityKey,
        train2Delayed60,
      }),
    [activeRoute, train1BaseDelay, fogDensityKey, train2Delayed60]
  );

  const alternatives = useMemo(() => {
    if (activeRoute.alternatives && activeRoute.alternatives.length > 0) {
      return activeRoute.alternatives;
    }
    return buildCustomAlternatives(activeRoute);
  }, [activeRoute]);

  const [logs, setLogs] = useState(() => [
    {
      id: 'init-1',
      timestamp: nowTimestamp(),
      service: 'EventBridge',
      message: `Polling rule active for PNR ${PRESET_ROUTES[0].pnr} (${PRESET_ROUTES[0].train1.number} → ${PRESET_ROUTES[0].train2.number})`,
    },
    {
      id: 'init-2',
      timestamp: nowTimestamp(),
      service: 'Lambda',
      message: `Computed initial buffer: -9 mins (${PRESET_ROUTES[0].transfer.stationCode}) | Risk: MODERATE RISK`,
    },
    {
      id: 'init-3',
      timestamp: nowTimestamp(),
      service: 'DynamoDB',
      message: `Synced route & cached 2 ranked backup trains for ${PRESET_ROUTES[0].transfer.stationCode} → ${PRESET_ROUTES[0].train2.toCode}`,
    },
  ]);

  const appendLog = (service, message) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: nowTimestamp(),
        service,
        message,
      },
      ...prev.slice(0, 39),
    ]);
  };

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Scroll-spy for the sticky 6-Step Progress Stepper Bar
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveStepId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -55% 0px',
        threshold: 0.15,
      }
    );

    STEP_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Light up AWS pipeline briefly and log updates when parameters change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const debounceId = setTimeout(() => {
      setAwsActiveStep('lambda');
      const t1 = setTimeout(() => setAwsActiveStep('dynamodb'), 260);
      const t2 = setTimeout(() => setAwsActiveStep(null), 650);
      timersRef.current.push(t1, t2);

      const bufStr =
        evaluation.remainingBuffer >= 0
          ? `+${evaluation.remainingBuffer}`
          : `${evaluation.remainingBuffer}`;

      appendLog(
        'Lambda',
        `Recalculated PNR ${activeRoute.pnr}: delay +${evaluation.totalTrain1Delay}m (${evaluation.fog.label}) | Buffer: ${bufStr} mins | Risk: ${evaluation.riskLevel}`
      );
      appendLog(
        'DynamoDB',
        `Persisted updated catch probability (${evaluation.catchProbability}%) for ${activeRoute.transfer.stationCode}`
      );
    }, 320);

    return () => clearTimeout(debounceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    train1BaseDelay,
    fogDensityKey,
    train2Delayed60,
    activeRoute.id,
    activeRoute.pnr,
  ]);

  const handleSelectPreset = (presetId) => {
    setIsCustomMode(false);
    setSelectedPresetId(presetId);
    setTdrClaimedRef(null);
    const chosen = PRESET_ROUTES.find((r) => r.id === presetId);
    if (chosen) {
      appendLog(
        'EventBridge',
        `Switched monitor target to PNR ${chosen.pnr} (${chosen.label})`
      );
    }
  };

  const handleSaveCustomRoute = (draft) => {
    const newCustom = {
      id: `custom-${Date.now()}`,
      label: `${draft.train1From} → ${draft.transferCode} → ${draft.train2To}`,
      corridorName: 'Custom Winter Corridor',
      pnr: draft.pnr || '9104827365',
      passengerPhone: '+91-98XXX-77210',
      passengerName: 'Custom Passenger',
      fogHotspot: draft.fogHotspot || 'Northern Fog Belt',
      hoursBeforeChartPrep: 4.5,
      originalFare: 1350,
      train1: {
        number: draft.train1Number,
        name: draft.train1Name,
        fromCode: draft.train1From,
        fromName: draft.train1From,
        toCode: draft.transferCode,
        toName: draft.transferCode,
        scheduledDeparture: '18:00',
        scheduledArrival: draft.train1Arr,
        platform: 'PF 4',
        coachClass: '3A',
        quota: 'GN',
      },
      transfer: {
        stationCode: draft.transferCode,
        stationName: draft.transferName || draft.transferCode,
        minTransferMinutes: Number(draft.minTransfer) || 20,
        platformNote: 'Platform transfer via FOB',
      },
      train2: {
        number: draft.train2Number,
        name: draft.train2Name,
        fromCode: draft.transferCode,
        fromName: draft.transferCode,
        toCode: draft.train2To,
        toName: draft.train2To,
        scheduledDeparture: draft.train2Dep,
        scheduledArrival: '14:30',
        platform: 'PF 2',
        coachClass: 'CC',
        quota: 'GN',
      },
      alternatives: [],
    };
    setCustomRoute(newCustom);
    setIsCustomMode(true);
    setTdrClaimedRef(null);
    appendLog(
      'EventBridge',
      `Registered custom connection PNR ${newCustom.pnr}: ${newCustom.label}`
    );
  };

  const handleSimulateCheck = () => {
    if (isSimulatingAws) return;
    clearScheduledTimers();
    setIsSimulatingAws(true);
    setHasSimulatedCheck(true);

    const bufStr =
      evaluation.remainingBuffer >= 0
        ? `+${evaluation.remainingBuffer}`
        : `${evaluation.remainingBuffer}`;

    setAwsActiveStep('eventbridge');
    appendLog(
      'EventBridge',
      `Triggered status check for PNR ${activeRoute.pnr} (Train ${activeRoute.train1.number} +${train1BaseDelay}m)`
    );

    const t1 = setTimeout(() => {
      setAwsActiveStep('lambda');
      appendLog(
        'Lambda',
        `Computed buffer: ${bufStr} mins | Catch Odds: ${evaluation.catchProbability}% | Risk: ${evaluation.riskLevel}`
      );
    }, 450);

    const t2 = setTimeout(() => {
      setAwsActiveStep('dynamodb');
      appendLog(
        'DynamoDB',
        `Updated connection state & verified seat inventory (${alternatives[0]?.trainNumber}: ${alternatives[0]?.availability})`
      );
    }, 900);

    const t3 = setTimeout(() => {
      setAwsActiveStep('sns');
      appendLog(
        'SNS',
        `Dispatched SMS & Push alert to ${activeRoute.passengerPhone} (${evaluation.riskLevel})`
      );
    }, 1350);

    const t4 = setTimeout(() => {
      setAwsActiveStep(null);
      setIsSimulatingAws(false);
      setSnsModalOpen(true);
    }, 1800);

    timersRef.current.push(t1, t2, t3, t4);
  };

  const handleResetDefaults = () => {
    setTrain1BaseDelay(20);
    setFogDensityKey('moderate');
    setTrain2Delayed60(false);
    setHasSimulatedCheck(false);
    setTdrClaimedRef(null);
    appendLog('EventBridge', 'Simulator reset to baseline winter demo state.');
  };

  const handleBookRailOne = (alt) => {
    launchRailOneBooking({
      train: alt,
      fromCode: activeRoute.transfer.stationCode,
      toCode: activeRoute.train2.toCode,
      onToast: showToast,
      onLog: appendLog,
    });
  };

  const handleOpenIrctcWeb = (alt) => {
    const fromCode = activeRoute.transfer.stationCode;
    const toCode = activeRoute.train2.toCode;
    showToast(`Opening IRCTC Web Portal for Train #${alt.trainNumber}...`);
    appendLog(
      'Action',
      `Opened official IRCTC Web booking portal for Train #${alt.trainNumber} (${fromCode} → ${toCode})`
    );
  };

  const handleOpenTdrPortal = () => {
    launchTdrRefundPortal({
      pnr: activeRoute.pnr,
      onToast: showToast,
      onLog: appendLog,
    });
  };

  const handleClaimTdr = () => {
    const refId = `TDR-${activeRoute.pnr.slice(-4)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    setTdrClaimedRef(refId);
    appendLog(
      'SNS',
      `Filed automated IRCTC TDR (${refId}) before chart cutoff — ₹${evaluation.tdr.savedAmount} protected`
    );
  };

  const scrollToBackups = () => {
    const el = document.getElementById('step-backups');
    if (el) {
      setActiveStepId('step-backups');
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewAlternativesFromModal = () => {
    setSnsModalOpen(false);
    scrollToBackups();
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100">
      {/* Subtle Background Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-cyan-500/8 blur-[120px]" />
      </div>

      <TopNavBar
        awsActiveStep={awsActiveStep}
        fogDensityKey={fogDensityKey}
        riskTone={evaluation.riskTone}
      />

      {/* Sticky 6-Step Guided Progress Stepper */}
      <ProgressStepperBar
        activeStepId={activeStepId}
        onSelectStep={setActiveStepId}
        evaluation={evaluation}
        hasSimulatedCheck={hasSimulatedCheck}
        awsActiveStep={awsActiveStep}
      />

      <main className="relative mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-6 lg:px-8">
        {/* STEP 1 — Journey Registration */}
        <JourneySetupCard
          selectedPresetId={selectedPresetId}
          onSelectPreset={handleSelectPreset}
          isCustomMode={isCustomMode}
          onToggleCustomMode={setIsCustomMode}
          activeRoute={activeRoute}
          onSaveCustomRoute={handleSaveCustomRoute}
        />

        {/* STEP 2 — Live Fog & Delay Simulator */}
        <SimulatorPanel
          train1BaseDelay={train1BaseDelay}
          onChangeTrain1Delay={setTrain1BaseDelay}
          fogDensityKey={fogDensityKey}
          onChangeFogDensity={setFogDensityKey}
          train2Delayed60={train2Delayed60}
          onToggleTrain2Delay={setTrain2Delayed60}
          onSimulateCheck={handleSimulateCheck}
          isSimulatingAws={isSimulatingAws}
          onResetDefaults={handleResetDefaults}
        />

        {/* STEP 3 — Live Timeline & Predictive Risk Engine */}
        <JourneyTracker
          activeRoute={activeRoute}
          evaluation={evaluation}
          train1BaseDelay={train1BaseDelay}
          train2Delayed60={train2Delayed60}
        />

        {/* STEP 4 — Smart Alert Banner / Trigger (SNS Alert Preview Strip) */}
        <SnsAlertBanner
          activeRoute={activeRoute}
          evaluation={evaluation}
          alternatives={alternatives}
          onOpenModal={() => setSnsModalOpen(true)}
          onScrollToBackups={scrollToBackups}
        />

        {/* STEP 5 — Backup Options & RailOne / TDR Action */}
        <AlternativesSection
          activeRoute={activeRoute}
          alternatives={alternatives}
          evaluation={evaluation}
          onBookRailOne={handleBookRailOne}
          onOpenIrctcWeb={handleOpenIrctcWeb}
          onOpenTdrPortal={handleOpenTdrPortal}
          tdrClaimedRef={tdrClaimedRef}
          onClaimTdr={handleClaimTdr}
        />

        {/* STEP 6 — AWS Serverless Pipeline & Live Telemetry */}
        <AwsArchitecturePanel
          awsActiveStep={awsActiveStep}
          logs={logs}
          onClearLogs={() => setLogs([])}
          activeRoute={activeRoute}
          evaluation={evaluation}
        />
      </main>

      {/* Simulated AWS SNS Alert Modal */}
      <SnsAlertModal
        isOpen={snsModalOpen}
        onClose={() => setSnsModalOpen(false)}
        activeRoute={activeRoute}
        evaluation={evaluation}
        alternatives={alternatives}
        onViewAlternatives={handleViewAlternativesFromModal}
      />

      {/* Floating Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex max-w-md items-center gap-3 rounded-full border border-sky-400/45 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-sky-100 shadow-[0_0_30px_rgba(56,189,248,0.3)] backdrop-blur-xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-0.5 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
