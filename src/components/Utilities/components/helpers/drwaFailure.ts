import { createCustomToast } from 'lib/sdkDapp';

const DRWA_DENIAL_CODE_PATTERN = /(DRWA_[A-Z0-9_]+)/;

const normalizeDrwaMessage = (errorMessage?: string) => {
  if (!errorMessage) {
    return null;
  }

  const denialCodeMatch = errorMessage.match(DRWA_DENIAL_CODE_PATTERN);
  const denialCode = denialCodeMatch?.[1];
  const normalizedMessage = errorMessage.toLowerCase();
  const isDrwaFailure =
    denialCode !== undefined ||
    normalizedMessage.includes('regulated asset') ||
    normalizedMessage.includes('compliance');

  if (!isDrwaFailure) {
    return null;
  }

  return {
    denialCode,
    message: errorMessage.trim()
  };
};

export const showDrwaFailureToast = (
  sessionId: string | null,
  errorMessage?: string
) => {
  const drwaFailure = normalizeDrwaMessage(errorMessage);

  if (!drwaFailure) {
    return false;
  }

  createCustomToast({
    toastId: `drwaFailure-${sessionId ?? 'unknown-session'}`,
    icon: 'warning',
    iconClassName: 'bg-warning',
    title: 'DRWA transfer denied',
    message: drwaFailure.denialCode ?? drwaFailure.message
  });

  return true;
};
