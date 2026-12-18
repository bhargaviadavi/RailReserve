import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Search,
  AlertCircle,
  XCircle,
  CalendarDays,
  TrainFront,
} from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { extractErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingService.getMyBookings();
      const list = Array.isArray(data) ? data : data.bookings || [];
      setBookings(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load your booking history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'all' ||
        String(b.status || '').toLowerCase() === statusFilter;

      const trainName = b.train?.trainName || b.trainName || '';
      const trainNumber = b.train?.trainNumber || b.trainNumber || '';
      const pnr = b.pnr || b._id || '';
      const query = searchTerm.trim().toLowerCase();

      const matchesQuery =
        !query ||
        String(pnr).toLowerCase().includes(query) ||
        String(trainName).toLowerCase().includes(query) ||
        String(trainNumber).toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [bookings, statusFilter, searchTerm]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const updated = await bookingService.cancelBooking(cancelTarget._id);
      const updatedBooking = updated.booking || updated;
      setBookings((prev) =>
        prev.map((item) =>
          item._id === cancelTarget._id
            ? { ...item, ...updatedBooking, status: updatedBooking.status || 'Cancelled' }
            : item
        )
      );
      setCancelTarget(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to cancel ticket.'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your reservations, allocated seats, passenger details, and manage
            cancellations.
          </p>
        </div>
        <Link to="/trains" className="btn-primary">
          <TrainFront className="h-4 w-4" />
          Book New Ticket
        </Link>
      </div>

      {/* Filters */}
      <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'confirmed', 'cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'bg-rail-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by PNR or train..."
            className="input-field pl-9"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="card h-44 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="card p-12 text-center">
          <Ticket className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-bold text-slate-900">No bookings found</h3>
          <p className="mt-1 text-sm text-slate-500">
            {bookings.length === 0
              ? 'You have not booked any train tickets yet.'
              : 'No bookings match the selected filter.'}
          </p>
          <Link to="/trains" className="btn-primary mt-5">
            Explore Trains
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const trainInfo = booking.train || {};
            const isCancelled =
              String(booking.status || '').toLowerCase() === 'cancelled';
            const seatList =
              booking.allocatedSeats?.join(', ') ||
              booking.passengers?.map((p) => p.seatNumber).filter(Boolean).join(', ') ||
              '—';

            return (
              <div key={booking._id} className="card overflow-hidden p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
                        PNR: {booking.pnr || booking._id?.slice(-8).toUpperCase()}
                      </span>
                      <StatusBadge value={booking.status || 'Confirmed'} />
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      #{trainInfo.trainNumber || booking.trainNumber}{' '}
                      {trainInfo.trainName || booking.trainName}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {trainInfo.source || booking.source} →{' '}
                      {trainInfo.destination || booking.destination}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-medium uppercase text-slate-500">Total Fare</p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {formatCurrency(booking.totalFare)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 sm:justify-end">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Journey: {formatDate(booking.journeyDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Coach &amp; Seats
                    </p>
                    <p className="mt-1 text-sm font-bold text-rail-700">
                      Class {booking.coachClass} • Seats: {seatList}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Passengers ({booking.passengers?.length || 0})
                    </p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {(booking.passengers || []).map((p, idx) => (
                        <span
                          key={`${p.name}-${idx}`}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                        >
                          <span className="font-semibold">{p.name}</span> ({p.age}/
                          {p.gender?.[0] || 'U'})
                          {p.seatNumber ? ` • ${p.seatNumber}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Ticket
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => !cancelling && setCancelTarget(null)}
        title="Confirm Ticket Cancellation"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to cancel booking{' '}
          <span className="font-mono font-bold text-slate-900">
            {cancelTarget?.pnr || cancelTarget?._id}
          </span>
          ? This will update your reservation status to Cancelled and release the
          allocated seats.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={cancelling}
            onClick={() => setCancelTarget(null)}
            className="btn-secondary"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={cancelling}
            onClick={handleConfirmCancel}
            className="btn-danger"
          >
            {cancelling ? 'Cancelling...' : 'Yes, Cancel Ticket'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
