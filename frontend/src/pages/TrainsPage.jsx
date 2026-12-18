import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  TrainFront,
  AlertCircle,
  MapPin,
  Calendar,
  Clock,
} from 'lucide-react';
import { trainService } from '../services/trainService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TrainCard from '../components/TrainCard';
import Modal from '../components/Modal';
import { calculateCoachFare, formatCurrency, getDurationLabel } from '../utils/formatters';
import { COACH_CLASSES } from '../utils/constants';

export default function TrainsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const today = new Date().toISOString().split('T')[0];

  const [filters, setFilters] = useState({
    source: searchParams.get('source') || '',
    destination: searchParams.get('destination') || '',
    search: searchParams.get('search') || '',
    date: searchParams.get('date') || today,
  });
  const [sortBy, setSortBy] = useState('departure');
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTrain, setSelectedTrain] = useState(null);

  const fetchTrains = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.source.trim()) params.source = activeFilters.source.trim();
      if (activeFilters.destination.trim())
        params.destination = activeFilters.destination.trim();
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();

      const data = await trainService.getTrains(params);
      const list = Array.isArray(data) ? data : data.trains || [];
      setTrains(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load trains.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrains();
  }, []);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams();
    if (filters.source.trim()) nextParams.set('source', filters.source.trim());
    if (filters.destination.trim()) nextParams.set('destination', filters.destination.trim());
    if (filters.search.trim()) nextParams.set('search', filters.search.trim());
    if (filters.date) nextParams.set('date', filters.date);
    setSearchParams(nextParams);
    fetchTrains(filters);
  };

  const handleReset = () => {
    const reset = { source: '', destination: '', search: '', date: today };
    setFilters(reset);
    setSearchParams({});
    fetchTrains(reset);
  };

  const sortedTrains = useMemo(() => {
    const copy = [...trains];
    if (sortBy === 'fare-asc') {
      return copy.sort((a, b) => Number(a.baseFare) - Number(b.baseFare));
    }
    if (sortBy === 'fare-desc') {
      return copy.sort((a, b) => Number(b.baseFare) - Number(a.baseFare));
    }
    return copy.sort((a, b) =>
      String(a.departureTime || '').localeCompare(String(b.departureTime || ''))
    );
  }, [trains, sortBy]);

  const handleBook = (train, coachClass, journeyDate) => {
    navigate(`/book/${train._id}`, {
      state: {
        train,
        coachClass,
        journeyDate: journeyDate || filters.date || today,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Available Trains &amp; Schedules
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse train routes, departure/arrival times, coach categories, and live seat
            availability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sortBy" className="text-xs font-semibold text-slate-500">
            Sort by:
          </label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field w-auto py-1.5 text-xs font-medium"
          >
            <option value="departure">Departure Time</option>
            <option value="fare-asc">Fare: Low to High</option>
            <option value="fare-desc">Fare: High to Low</option>
          </select>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <form onSubmit={handleApplyFilters} className="card mb-8 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Train Name / Number
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                placeholder="e.g., 12951 or Rajdhani"
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              From Station
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.source}
                onChange={(e) => setFilters((p) => ({ ...p, source: e.target.value }))}
                placeholder="Origin city/station"
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              To Station
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.destination}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, destination: e.target.value }))
                }
                placeholder="Destination city/station"
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Journey Date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="date"
                min={today}
                value={filters.date}
                onChange={(e) => setFilters((p) => ({ ...p, date: e.target.value }))}
                className="input-field pl-9"
              />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary flex-1">
              <Search className="h-4 w-4" />
              Filter
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="btn-secondary px-3"
              title="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Results */}
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="card h-52 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : sortedTrains.length === 0 ? (
        <div className="card p-12 text-center">
          <TrainFront className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-bold text-slate-900">No trains found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filters or checking a different origin/destination pair.
          </p>
          <button type="button" onClick={handleReset} className="btn-secondary mt-5">
            Show All Trains
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Showing {sortedTrains.length} train{sortedTrains.length === 1 ? '' : 's'}
          </p>
          {sortedTrains.map((train) => (
            <TrainCard
              key={train._id || train.trainNumber}
              train={train}
              journeyDate={filters.date}
              isAdmin={isAdmin}
              onBook={handleBook}
              onViewDetails={setSelectedTrain}
            />
          ))}
        </div>
      )}

      {/* Train Journey Details Modal */}
      <Modal
        isOpen={Boolean(selectedTrain)}
        onClose={() => setSelectedTrain(null)}
        title={
          selectedTrain
            ? `#${selectedTrain.trainNumber} — ${selectedTrain.trainName}`
            : 'Train Details'
        }
      >
        {selectedTrain && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-xs text-slate-500">Origin</p>
                  <p className="font-bold text-slate-900">{selectedTrain.source}</p>
                  <p className="text-xs font-semibold text-rail-600">
                    Departs {selectedTrain.departureTime}
                  </p>
                </div>
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                    <Clock className="h-3.5 w-3.5" />
                    {getDurationLabel(
                      selectedTrain.departureTime,
                      selectedTrain.arrivalTime
                    )}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Destination</p>
                  <p className="font-bold text-slate-900">{selectedTrain.destination}</p>
                  <p className="text-xs font-semibold text-rail-600">
                    Arrives {selectedTrain.arrivalTime}
                  </p>
                </div>
              </div>
            </div>

            {selectedTrain.routeStops?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-800">Intermediate Stops</h4>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {[selectedTrain.source, ...selectedTrain.routeStops, selectedTrain.destination].map(
                    (stop, index, arr) => (
                      <div key={`${stop}-${index}`} className="flex items-center gap-2">
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                          {stop}
                        </span>
                        {index < arr.length - 1 && (
                          <span className="text-xs text-slate-400">→</span>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-sm font-bold text-slate-800">Coach Fares &amp; Availability</h4>
              <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {(selectedTrain.coaches?.length > 0
                  ? selectedTrain.coaches
                  : COACH_CLASSES.slice(0, 4).map((c) => ({
                      coachClass: c.code,
                      availableSeats: 40,
                      fare: calculateCoachFare(selectedTrain.baseFare, c.code),
                    }))
                ).map((coach) => (
                  <div
                    key={coach.coachClass}
                    className="flex items-center justify-between px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-slate-800">{coach.coachClass}</span>
                    <span className="text-xs text-slate-500">
                      {coach.availableSeats} seats available
                    </span>
                    <span className="font-bold text-rail-700">
                      {formatCurrency(
                        calculateCoachFare(
                          selectedTrain.baseFare,
                          coach.coachClass,
                          selectedTrain.coaches
                        )
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {!isAdmin && (
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTrain(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedTrain;
                    setSelectedTrain(null);
                    handleBook(
                      target,
                      target.coaches?.[0]?.coachClass || 'SL',
                      filters.date
                    );
                  }}
                  className="btn-primary"
                >
                  Proceed to Booking
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
