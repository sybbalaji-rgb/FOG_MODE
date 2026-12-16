import { FOG_DENSITY_LEVELS } from '../data/routes.js';

/**
 * Parses "HH:MM" into total minutes from midnight.
 */
export function parseTimeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/**
 * Formats minutes since midnight into "HH:MM" and optional "+1d" day rollover tag.
 */
export function formatMinutesToTime(totalMinutes) {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const dayOffset = Math.floor(totalMinutes / 1440);
  const h = String(Math.floor(normalized / 60)).padStart(2, '0');
  const m = String(normalized % 60).padStart(2, '0');
  return {
    time: `${h}:${m}`,
    dayTag: dayOffset > 0 ? `+${dayOffset}d` : '',
  };
}

/**
 * Builds fallback alternative trains when the user creates a custom route.
 */
export function buildCustomAlternatives(route) {
  const depMins = parseTimeToMinutes(route.train2.scheduledDeparture);
  const alt1Dep = formatMinutesToTime(depMins + 185);
  const alt1Arr = formatMinutesToTime(depMins + 445);
  const alt2Dep = formatMinutesToTime(depMins + 290);
  const alt2Arr = formatMinutesToTime(depMins + 530);

  return [
    {
      id: 'custom-alt-1',
      rank: 1,
      type: 'Next Connecting Train',
      trainNumber: '12419',
      trainName: `${route.transfer.stationCode}–${route.train2.toCode} Intercity SF`,
      departureTime: alt1Dep.time,
      arrivalTime: alt1Arr.time,
      duration: '4h 20m',
      availability: 'AVL 18',
      availabilityTone: 'emerald',
      fare: Math.round((route.originalFare || 1200) * 0.65),
      coachClass: 'CC',
      quota: 'Tatkal Ready',
      platform: 'PF 5',
      routeNote: `Direct from ${route.transfer.stationCode} • Safe buffer window`,
      riskScore: 9,
    },
    {
      id: 'custom-alt-2',
      rank: 2,
      type: 'Alternate Express Route',
      trainNumber: '22458',
      trainName: `${route.transfer.stationCode}–${route.train2.toCode} Special Exp`,
      departureTime: alt2Dep.time,
      arrivalTime: alt2Arr.time,
      duration: '4h 00m',
      availability: 'RAC 4',
      availabilityTone: 'amber',
      fare: Math.round((route.originalFare || 1200) * 0.92),
      coachClass: '3A',
      quota: 'GN',
      platform: 'PF 8',
      routeNote: `Alternate trunk line avoiding ${route.fogHotspot || 'fog zone'}`,
      riskScore: 14,
    },
  ];
}

/**
 * Core predictive connection risk engine for Fog Mode.
 */
export function evaluateConnectionRisk({
  route,
  train1BaseDelay,
  fogDensityKey,
  train2Delayed60,
}) {
  const fog = FOG_DENSITY_LEVELS[fogDensityKey] || FOG_DENSITY_LEVELS.clear;

  // Predictive fog compounding adds extra minutes on top of current Train 1 delay
  const fogPenaltyMinutes =
    fogDensityKey === 'clear'
      ? 0
      : Math.round(fog.baseExtraMinutes + train1BaseDelay * fog.multiplier);

  const totalTrain1Delay = train1BaseDelay + fogPenaltyMinutes;
  const train2Delay = train2Delayed60 ? 60 : 0;

  const schedArr1 = parseTimeToMinutes(route.train1.scheduledArrival);
  let schedDep2 = parseTimeToMinutes(route.train2.scheduledDeparture);

  // Handle overnight connection if Train 2 scheduled departure is earlier in the clock than Train 1 arrival
  if (schedDep2 < schedArr1) {
    schedDep2 += 1440;
  }

  const scheduledWindowMinutes = schedDep2 - schedArr1;
  const estArr1Minutes = schedArr1 + totalTrain1Delay;
  const adjDep2Minutes = schedDep2 + train2Delay;

  const estArr1Formatted = formatMinutesToTime(estArr1Minutes);
  const adjDep2Formatted = formatMinutesToTime(adjDep2Minutes);

  const actualTransferWindow = adjDep2Minutes - estArr1Minutes;
  const minRequired = Number(route.transfer.minTransferMinutes) || 20;
  const remainingBuffer = actualTransferWindow - minRequired;

  // Determine risk tier & catch probability
  let riskLevel = 'LOW RISK';
  let riskTone = 'emerald';
  let catchProbability = 95;

  if (remainingBuffer >= 20) {
    riskLevel = 'LOW RISK';
    riskTone = 'emerald';
    catchProbability = Math.min(98, Math.round(86 + (remainingBuffer - 20) * 0.35));
  } else if (remainingBuffer >= 5) {
    riskLevel = 'MODERATE RISK';
    riskTone = 'amber';
    // Maps 5..19 mins -> 52%..82%
    catchProbability = Math.round(52 + ((remainingBuffer - 5) / 14) * 30);
  } else if (remainingBuffer >= -10) {
    riskLevel = 'MODERATE RISK';
    riskTone = 'amber';
    // Maps -10..4 mins -> 26%..49%
    catchProbability = Math.round(26 + ((remainingBuffer + 10) / 14) * 23);
  } else {
    riskLevel = 'CRITICAL RISK';
    riskTone = 'red';
    // Maps < -10 mins -> 6%..24%
    catchProbability = Math.max(5, Math.round(24 + (remainingBuffer + 10) * 0.4));
  }

  // Edge case: if Train 1 arrives literally after Train 2 leaves and margin is < -5, ensure CRITICAL
  if (actualTransferWindow <= 0) {
    riskLevel = 'CRITICAL RISK';
    riskTone = 'red';
    catchProbability = Math.max(4, Math.min(18, Math.round(18 + actualTransferWindow * 0.25)));
  }

  // Generate smart contextual insight message
  let insight = '';
  if (train2Delayed60 && remainingBuffer >= 5) {
    insight = `Good news: Connecting train ${route.train2.number} is also delayed by +60 mins (new dep ${adjDep2Formatted.time}). Despite ${totalTrain1Delay}m delay on ${route.train1.number}, your buffer at ${route.transfer.stationCode} recovers to +${remainingBuffer} mins — you can still make the connection.`;
  } else if (train2Delayed60 && remainingBuffer < 5) {
    insight = `Even with ${route.train2.number} delayed +60 mins, ${fog.label.toLowerCase()} near ${route.fogHotspot} (+${fogPenaltyMinutes}m predictive) pushes ${route.train1.number} to +${totalTrain1Delay}m delay. Remaining buffer at ${route.transfer.stationCode} is ${remainingBuffer} mins.`;
  } else if (riskLevel === 'LOW RISK') {
    insight =
      fogPenaltyMinutes > 0
        ? `${fog.label} adds +${fogPenaltyMinutes}m predictive caution along ${route.fogHotspot}, but your ${minRequired}-min transfer buffer at ${route.transfer.stationCode} holds safely at +${remainingBuffer} mins.`
        : `Corridor running smoothly. Your ${minRequired}-min transfer at ${route.transfer.stationCode} has a comfortable +${remainingBuffer} mins spare buffer.`;
  } else if (riskLevel === 'MODERATE RISK') {
    insight = `${fog.label} near ${route.fogHotspot} is compounding delays (+${fogPenaltyMinutes}m predictive). Your ${minRequired}-min transfer buffer at ${route.transfer.stationCode} narrows to ${remainingBuffer >= 0 ? `+${remainingBuffer}` : remainingBuffer} mins — keep backup options ready.`;
  } else {
    insight = `${fog.label} near ${route.fogHotspot} is compounding delays (+${fogPenaltyMinutes}m predictive). Your ${minRequired}-min transfer buffer at ${route.transfer.stationCode} drops to ${remainingBuffer} mins — high chance of missed connection.`;
  }

  // TDR 4-hour Chart Preparation Window logic
  const baseHoursBeforeChart = route.hoursBeforeChartPrep ?? 4.8;
  // If Train 2 is delayed by 60 mins, chart prep shifts slightly later (+0.8h), giving more TDR headroom
  const effectiveHoursToChartPrep = Number(
    (baseHoursBeforeChart + (train2Delayed60 ? 0.8 : 0)).toFixed(1)
  );
  const tdrEligibleBeforeChart = effectiveHoursToChartPrep >= 4.0;
  const originalFare = route.originalFare || 1420;
  const tdrSavedAmount = tdrEligibleBeforeChart
    ? originalFare
    : Math.round(originalFare * 0.5);

  return {
    fog,
    fogPenaltyMinutes,
    totalTrain1Delay,
    train2Delay,
    scheduledWindowMinutes,
    actualTransferWindow,
    remainingBuffer,
    estArrival1: estArr1Formatted.time,
    estArrival1DayTag: estArr1Formatted.dayTag,
    adjDeparture2: adjDep2Formatted.time,
    adjDeparture2DayTag: adjDep2Formatted.dayTag,
    riskLevel,
    riskTone,
    catchProbability,
    insight,
    tdr: {
      hoursBeforeChart: effectiveHoursToChartPrep,
      eligibleFullProtection: tdrEligibleBeforeChart,
      originalFare,
      savedAmount: tdrSavedAmount,
    },
  };
}
