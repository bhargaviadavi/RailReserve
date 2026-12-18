import crypto from 'crypto';
import { COACH_MULTIPLIERS, COACH_PREFIXES } from './constants.js';

export const generatePNR = () => {
  const randomDigits = crypto.randomInt(10000000, 99999999);
  return `RR${randomDigits}`;
};

export const buildDefaultCoaches = (baseFare) => {
  const classes = ['SL', 'CC', '3A', '2A'];
  return classes.map((coachClass) => ({
    coachClass,
    totalSeats: 60,
    availableSeats: 60,
    fare: Math.round(Number(baseFare) * (COACH_MULTIPLIERS[coachClass] || 1)),
  }));
};

export const allocateCoachSeats = (coach, count) => {
  const prefix = COACH_PREFIXES[coach.coachClass] || 'G';
  const bookedSoFar = Math.max(0, coach.totalSeats - coach.availableSeats);
  const seats = [];

  for (let i = 1; i <= count; i += 1) {
    const seq = bookedSoFar + i;
    const coachIndex = Math.ceil(seq / 72);
    const berthNumber = ((seq - 1) % 72) + 1;
    seats.push(`${prefix}${coachIndex}-${berthNumber}`);
  }

  return seats;
};
