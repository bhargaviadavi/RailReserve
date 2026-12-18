import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  TrainFront,
  Ticket,
  Users,
} from 'lucide-react';
import { trainService } from '../services/trainService';
import { bookingService } from '../services/bookingService';
import { extractErrorMessage } from '../services/api';
import { BERTH_PREFERENCES, COACH_CLASSES } from '../utils/constants';
import {
  calculateCoachFare,
  formatCurrency,
  formatDate,
  getDurationLabel,
} from '../utils/formatters';

const createEmptyPassenger = () => ({
  name: '',
  age: '',
  gender: 'Male',
  berthPreference: 'No Preference',
});

export default function BookTrainPage() {
  const { trainId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  const [train, setTrain] = useState(location.state?.train || null);
  const [loadingTrain, setLoadingTrain] = useState(!location.state?.train);
  const [journeyDate, setJourneyDate] = useState(location.state?.journeyDate || today);
  const [coachClass, setCoachClass] = useState(location.state?.coachClass || 'SL');
  const [passengers, setPassengers] = useState([createEmptyPassenger()]);
  const [contactEmail, setContactEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (train) return;
    let active = true;
    const loadTrain = async () => {
      try {
        const data = await trainService.getTrainById(trainId);
        if (active) setTrain(data.train || data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load train details.'));
      } finally {
        if (active) setLoadingTrain(false);
      }
    };
    loadTrain();
    return () => {
      active = false;
    };
  }, [trainId, train]);

  const availableCoaches = useMemo(() => {
    if (!train) return COACH_CLASSES.map((c) => ({ coachClass: c.code, label: c.label }));
    if (train.coaches?.length > 0) return train.coaches;
    return COACH_CLASSES.slice(0, 4).map((c) => ({
      coachClass: c.code,
      availableSeats: 40,
      fare: calculateCoachFare(train.baseFare, c.code),
    }));
  }, [train]);

  const farePerPassenger = useMemo(() => {
    if (!train) return 0;
    return calculateCoachFare(train.baseFare, coachClass, train.coaches);
  }, [train, coachClass]);

  const subtotal = farePerPassenger * passengers.length;
  const serviceFee = Math.round(subtotal * 0.03);
  const totalFare = subtotal + serviceFee;

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    );
  };

  const addPassenger = () => {
    if (passengers.length >= 6) return;
    setPassengers((prev) => [...prev, createEmptyPassenger()]);
  };

  const removePassenger = (index) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    for (let i = 0; i < passengers.length; i += 1) {
      const p = passengers[i];
      if (!p.name.trim() || !p.age || Number(p.age) < 1 || Number(p.age) > 120) {
        setError(`Please enter a valid name and age (1-120) for Passenger ${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        trainId: train._id,
        journeyDate,
        coachClass,
        contactEmail: contactEmail.trim() || undefined,
        passengers: passengers.map((p) => ({
          name: p.name.trim(),
          age: Number(p.age),
          gender: p.gender,
          berthPreference: p.berthPreference,
        })),
      };
      const data = await bookingService.createBooking(payload);
      setConfirmedBooking(data.booking || data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not complete reservation.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingTrain) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="card h-72 animate-pulse bg-slate-100" />
      </div>
    );
  }

  if (!train) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="card p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Train Not Found</h2>
          <p className="mt-1 text-sm text-slate-500">{error || 'Unable to locate this train.'}</p>
          <Link to="/trains" className="btn-primary mt-5">
            Back to Trains
          </Link>
        </div>
      </div>
    );
  }

  if (confirmedBooking) {
    const seats =
      confirmedBooking.allocatedSeats?.join(', ') ||
      confirmedBooking.passengers?.map((p) => p.seatNumber).filter(Boolean).join(', ') ||
      'Assigned';

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="card overflow-hidden">
          <div className="bg-emerald-600 px-6 py-6 text-white">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8" />
              <div>
                <h1 className="text-xl font-bold">Ticket Booking Confirmed!</h1>
                <p className="text-sm text-emerald-100">
                  PNR: <span className="font-mono font-bold">{confirmedBooking.pnr || confirmedBooking._id}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Train</p>
                <p className="font-bold text-slate-900">
                  #{train.trainNumber} {train.trainName}
                </p>
                <p className="text-xs text-slate-600">
                  {train.source} ({train.departureTime}) → {train.destination} ({train.arrivalTime})
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-semibold uppercase text-slate-500">Journey &amp; Coach</p>
                <p className="font-bold text-slate-900">
                  {formatDate(confirmedBooking.journeyDate || journeyDate)}
                </p>
                <p className="text-xs font-semibold text-rail-700">
                  Class {confirmedBooking.coachClass || coachClass} • Seats: {seats}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-800">Passenger Manifest</h3>
              <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {(confirmedBooking.passengers || passengers).map((p, idx) => (
                  <div
                    key={`${p.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{p.name}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        ({p.age} yrs, {p.gender})
                      </span>
                    </div>
                    <span className="rounded-md bg-rail-50 px-2.5 py-1 text-xs font-bold text-rail-700">
                      Seat: {p.seatNumber || confirmedBooking.allocatedSeats?.[idx] || 'Auto'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
              <div>
                <p className="text-xs text-slate-500">Total Fare Paid</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {formatCurrency(confirmedBooking.totalFare ?? totalFare)}
                </p>
              </div>
              <div className="flex gap-3">
                <Link to="/trains" className="btn-secondary">
                  Book Another
                </Link>
                <Link to="/my-bookings" className="btn-primary">
                  <Ticket className="h-4 w-4" />
                  Go to My Bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Trains
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-8">
          {/* Train Banner */}
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rail-50 text-rail-600">
                  <TrainFront className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="text-lg font-bold text-slate-900">
                    #{train.trainNumber} — {train.trainName}
                  </h1>
                  <p className="text-xs text-slate-500">
                    {train.source} ({train.departureTime}) → {train.destination} (
                    {train.arrivalTime}) •{' '}
                    {getDurationLabel(train.departureTime, train.arrivalTime)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Journey & Coach */}
          <div className="card p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">
              1. Journey Date &amp; Coach Category
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
                  Journey Date
                </label>
                <input
                  type="date"
                  required
                  min={today}
                  value={journeyDate}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
                  Contact Email (Optional)
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="For e-ticket updates"
                  className="input-field"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-600">
                Select Coach Class
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {availableCoaches.map((c) => {
                  const active = coachClass === c.coachClass;
                  const coachFare = calculateCoachFare(
                    train.baseFare,
                    c.coachClass,
                    train.coaches
                  );
                  return (
                    <button
                      key={c.coachClass}
                      type="button"
                      onClick={() => setCoachClass(c.coachClass)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-rail-600 bg-rail-50 ring-2 ring-rail-500/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">
                          {c.coachClass}
                        </span>
                        <span className="text-xs font-bold text-rail-700">
                          {formatCurrency(coachFare)}
                        </span>
                      </div>
                      {typeof c.availableSeats === 'number' && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {c.availableSeats} seats left
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Passengers */}
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-rail-600" />
                <h2 className="text-base font-bold text-slate-900">
                  2. Passenger Details ({passengers.length}/6)
                </h2>
              </div>
              <button
                type="button"
                onClick={addPassenger}
                disabled={passengers.length >= 6}
                className="btn-secondary py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Passenger
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {passengers.map((passenger, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                      Passenger {idx + 1}
                    </span>
                    {passengers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePassenger(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={passenger.name}
                        onChange={(e) => updatePassenger(idx, 'name', e.target.value)}
                        placeholder="Passenger full name"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Age
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={120}
                        value={passenger.age}
                        onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                        placeholder="Age"
                        className="input-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        Gender
                      </label>
                      <select
                        value={passenger.gender}
                        onChange={(e) => updatePassenger(idx, 'gender', e.target.value)}
                        className="input-field"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 sm:w-1/2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Berth Preference
                    </label>
                    <select
                      value={passenger.berthPreference}
                      onChange={(e) =>
                        updatePassenger(idx, 'berthPreference', e.target.value)
                      }
                      className="input-field"
                    >
                      {BERTH_PREFERENCES.map((pref) => (
                        <option key={pref} value={pref}>
                          {pref}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={submitting} className="btn-primary px-6 py-3 text-base">
              <Ticket className="h-4 w-4" />
              {submitting ? 'Confirming Reservation...' : `Confirm & Book (${formatCurrency(totalFare)})`}
            </button>
          </div>
        </form>

        {/* Fare Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="card sticky top-24 p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">Fare Summary</h2>
            <div className="mt-4 space-y-3 border-b border-slate-200 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Journey Date</span>
                <span className="font-semibold text-slate-900">{formatDate(journeyDate)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Coach Class</span>
                <span className="font-semibold text-slate-900">{coachClass}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>
                  Base Ticket ({passengers.length} × {formatCurrency(farePerPassenger)})
                </span>
                <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Portal &amp; Convenience Fee (3%)</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(serviceFee)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Total Payable</span>
              <span className="text-2xl font-extrabold text-rail-700">
                {formatCurrency(totalFare)}
              </span>
            </div>

            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              Seats are automatically allocated upon booking confirmation and recorded in
              your booking history.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
