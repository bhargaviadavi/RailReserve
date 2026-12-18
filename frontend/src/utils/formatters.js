import { COACH_MULTIPLIER_MAP } from './constants';

export const formatCurrency = (amount) => {
  const numeric = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const calculateCoachFare = (baseFare, coachClass, trainCoaches = []) => {
  const configured = trainCoaches?.find((c) => c.coachClass === coachClass);
  if (configured && Number(configured.fare) > 0) {
    return Number(configured.fare);
  }
  const multiplier = COACH_MULTIPLIER_MAP[coachClass] || 1;
  return Math.round((Number(baseFare) || 0) * multiplier);
};

export const getDurationLabel = (departureTime, arrivalTime) => {
  if (!departureTime || !arrivalTime) return '—';
  const [depH, depM] = departureTime.split(':').map(Number);
  const [arrH, arrM] = arrivalTime.split(':').map(Number);
  if ([depH, depM, arrH, arrM].some(Number.isNaN)) return '—';

  let diffMinutes = arrH * 60 + arrM - (depH * 60 + depM);
  if (diffMinutes < 0) diffMinutes += 24 * 60;
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
};
