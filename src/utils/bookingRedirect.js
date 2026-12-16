export const IRCTC_WEB_URL = 'https://www.irctc.co.in/nget/train-search';
export const RAILONE_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=org.cris.aikyam';
export const RAILONE_ANDROID_INTENT =
  'intent://book#Intent;package=org.cris.aikyam;end';

export async function copyTextSafely(text) {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

/**
 * Copies train details, triggers mobile RailOne deep-link / desktop IRCTC fallback,
 * emits a toast notification, and logs the action to the AWS Event Log.
 */
export async function launchRailOneBooking({
  train,
  fromCode,
  toCode,
  onToast,
  onLog,
}) {
  const summary = `${train.trainNumber} (${train.trainName}) | ${fromCode} → ${toCode} | Dep: ${train.departureTime}`;
  await copyTextSafely(summary);

  const shortSummary = `${train.trainNumber} & ${fromCode} → ${toCode}`;
  if (onToast) {
    onToast(`Copied ${shortSummary} — Opening RailOne...`);
  }
  if (onLog) {
    onLog(
      'Action',
      `Redirected passenger to RailOne Super App for Train #${train.trainNumber} (${fromCode} → ${toCode}, Dep ${train.departureTime})`
    );
  }

  if (isMobileDevice()) {
    const startedAt = Date.now();
    window.location.href = RAILONE_ANDROID_INTENT;

    setTimeout(() => {
      // If the native app did not foreground within 1.2s, open Play Store safely
      if (!document.hidden && Date.now() - startedAt < 2500) {
        window.open(RAILONE_PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
      }
    }, 1200);
  } else {
    window.open(IRCTC_WEB_URL, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Copies the passenger's PNR and opens the official IRCTC portal in a new tab.
 */
export async function launchTdrRefundPortal({ pnr, onToast, onLog }) {
  await copyTextSafely(pnr);

  if (onToast) {
    onToast(`Copied PNR ${pnr} — Opening IRCTC TDR Refund Portal...`);
  }
  if (onLog) {
    onLog(
      'Action',
      `Copied PNR ${pnr} & opened official IRCTC TDR Refund Portal in new tab`
    );
  }

  window.open(IRCTC_WEB_URL, '_blank', 'noopener,noreferrer');
}
