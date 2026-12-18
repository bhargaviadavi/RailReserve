export const COACH_CLASSES = [
  { code: 'SL', label: 'Sleeper (SL)', multiplier: 1.0, description: 'Non-AC sleeper berths' },
  { code: 'CC', label: 'Chair Car (CC)', multiplier: 1.3, description: 'AC reclining seating' },
  { code: '3A', label: 'AC 3 Tier (3A)', multiplier: 1.8, description: 'Air-conditioned 3-tier sleeper' },
  { code: '2A', label: 'AC 2 Tier (2A)', multiplier: 2.5, description: 'Spacious AC 2-tier sleeper' },
  { code: '1A', label: 'First AC (1A)', multiplier: 3.8, description: 'Private cabins & coupes' },
];

export const COACH_MULTIPLIER_MAP = COACH_CLASSES.reduce((acc, item) => {
  acc[item.code] = item.multiplier;
  return acc;
}, {});

export const BERTH_PREFERENCES = [
  'No Preference',
  'Lower',
  'Middle',
  'Upper',
  'Side Lower',
  'Side Upper',
  'Window',
];

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
