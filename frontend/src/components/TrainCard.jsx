import { ArrowRight, CalendarDays, Clock, Info, Train } from 'lucide-react';
import { COACH_CLASSES } from '../utils/constants';
import { calculateCoachFare, formatCurrency, getDurationLabel } from '../utils/formatters';

export default function TrainCard({
  train,
  journeyDate,
  onBook,
  onViewDetails,
  isAdmin = false,
}) {
  const coaches =
    train.coaches && train.coaches.length > 0
      ? train.coaches
      : COACH_CLASSES.slice(0, 4).map((c) => ({
          coachClass: c.code,
          availableSeats: train.totalSeats ? Math.floor(train.totalSeats / 4) : 40,
          fare: calculateCoachFare(train.baseFare, c.code),
        }));

  const duration = getDurationLabel(train.departureTime, train.arrivalTime);

  return (
    <div className="card overflow-hidden transition hover:border-rail-300 hover:shadow-md">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-rail-50 px-2.5 py-1 text-xs font-bold text-rail-700">
                <Train className="h-3.5 w-3.5" />#{train.trainNumber}
              </span>
              <h3 className="text-lg font-bold text-slate-900">{train.trainName}</h3>
            </div>
            {train.runningDays?.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                <span>Runs on:</span>
                {train.runningDays.map((day) => (
                  <span
                    key={day}
                    className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {day}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Base Fare
            </p>
            <p className="text-xl font-extrabold text-slate-900">
              {formatCurrency(train.baseFare)}
            </p>
          </div>
        </div>

        {/* Route & Schedule */}
        <div className="my-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
          <div>
            <p className="text-2xl font-bold text-slate-900">{train.departureTime}</p>
            <p className="text-sm font-semibold text-slate-700">{train.source}</p>
            <p className="text-xs text-slate-400">Departure</p>
          </div>

          <div className="flex flex-col items-start sm:items-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5" />
              {duration}
            </span>
            <div className="mt-2 hidden w-full items-center gap-1 sm:flex">
              <span className="h-2 w-2 rounded-full bg-rail-500" />
              <div className="h-0.5 flex-1 bg-slate-200" />
              <ArrowRight className="h-4 w-4 text-rail-600" />
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-2xl font-bold text-slate-900">{train.arrivalTime}</p>
            <p className="text-sm font-semibold text-slate-700">{train.destination}</p>
            <p className="text-xs text-slate-400">Arrival</p>
          </div>
        </div>

        {/* Coach Classes */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {coaches.map((coach) => {
            const fare = calculateCoachFare(train.baseFare, coach.coachClass, train.coaches);
            const seats = coach.availableSeats ?? 0;
            return (
              <button
                key={coach.coachClass}
                type="button"
                disabled={isAdmin || seats <= 0}
                onClick={() => onBook?.(train, coach.coachClass, journeyDate)}
                className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-rail-400 hover:bg-rail-50/60 disabled:cursor-default disabled:hover:border-slate-200 disabled:hover:bg-slate-50/70"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {coach.coachClass}
                  </span>
                  <span className="text-xs font-bold text-rail-700">
                    {formatCurrency(fare)}
                  </span>
                </div>
                <span
                  className={`mt-1 text-[11px] font-semibold ${
                    seats > 10
                      ? 'text-emerald-600'
                      : seats > 0
                        ? 'text-amber-600'
                        : 'text-rose-600'
                  }`}
                >
                  {seats > 0 ? `${seats} seats avail.` : 'Waitlist / Full'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => onViewDetails?.(train)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rail-600 hover:text-rail-700"
          >
            <Info className="h-4 w-4" />
            View Journey & Route Info
          </button>

          {!isAdmin && (
            <button
              type="button"
              onClick={() => onBook?.(train, coaches[0]?.coachClass || 'SL', journeyDate)}
              className="btn-primary"
            >
              Book Ticket
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
