import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  TrainFront,
  Ticket,
  Plus,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { trainService } from '../services/trainService';
import { extractErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { COACH_CLASSES, DAYS_OF_WEEK } from '../utils/constants';
import { calculateCoachFare, formatCurrency, formatDate } from '../utils/formatters';

const buildDefaultCoaches = (baseFare = 500) =>
  COACH_CLASSES.slice(0, 4).map((c) => ({
    coachClass: c.code,
    totalSeats: 60,
    availableSeats: 60,
    fare: calculateCoachFare(baseFare, c.code),
  }));

const EMPTY_TRAIN_FORM = {
  trainNumber: '',
  trainName: '',
  source: '',
  destination: '',
  departureTime: '08:00',
  arrivalTime: '16:30',
  baseFare: 500,
  runningDays: [...DAYS_OF_WEEK],
  routeStopsText: '',
  coaches: buildDefaultCoaches(500),
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('trains');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalTrains: 0,
    totalRevenue: 0,
  });
  const [trains, setTrains] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');

  // Train Add/Edit Modal state
  const [trainModalOpen, setTrainModalOpen] = useState(false);
  const [editingTrainId, setEditingTrainId] = useState(null);
  const [trainForm, setTrainForm] = useState(EMPTY_TRAIN_FORM);
  const [savingTrain, setSavingTrain] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingTrain, setDeletingTrain] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, trainsRes, bookingsRes, usersRes] = await Promise.all([
        adminService.getDashboardStats(),
        trainService.getTrains(),
        adminService.getAllBookings(),
        adminService.getUsers(),
      ]);

      const trainList = Array.isArray(trainsRes) ? trainsRes : trainsRes.trains || [];
      const bookingList = Array.isArray(bookingsRes)
        ? bookingsRes
        : bookingsRes.bookings || [];
      const userList = Array.isArray(usersRes) ? usersRes : usersRes.users || [];

      setTrains(trainList);
      setBookings(bookingList);
      setUsers(userList);
      setStats({
        totalUsers: statsRes.totalUsers ?? userList.length,
        totalBookings: statsRes.totalBookings ?? bookingList.length,
        totalTrains: statsRes.totalTrains ?? trainList.length,
        totalRevenue: statsRes.totalRevenue ?? 0,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load administrator dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const openAddTrainModal = () => {
    setEditingTrainId(null);
    setTrainForm({
      ...EMPTY_TRAIN_FORM,
      runningDays: [...DAYS_OF_WEEK],
      coaches: buildDefaultCoaches(500),
    });
    setFormError('');
    setTrainModalOpen(true);
  };

  const openEditTrainModal = (train) => {
    setEditingTrainId(train._id);
    setTrainForm({
      trainNumber: train.trainNumber || '',
      trainName: train.trainName || '',
      source: train.source || '',
      destination: train.destination || '',
      departureTime: train.departureTime || '08:00',
      arrivalTime: train.arrivalTime || '16:30',
      baseFare: train.baseFare ?? 500,
      runningDays:
        train.runningDays?.length > 0 ? [...train.runningDays] : [...DAYS_OF_WEEK],
      routeStopsText: Array.isArray(train.routeStops)
        ? train.routeStops.join(', ')
        : '',
      coaches:
        train.coaches?.length > 0
          ? train.coaches.map((c) => ({ ...c }))
          : buildDefaultCoaches(train.baseFare ?? 500),
    });
    setFormError('');
    setTrainModalOpen(true);
  };

  const toggleRunningDay = (day) => {
    setTrainForm((prev) => {
      const exists = prev.runningDays.includes(day);
      return {
        ...prev,
        runningDays: exists
          ? prev.runningDays.filter((d) => d !== day)
          : [...prev.runningDays, day],
      };
    });
  };

  const handleCoachChange = (index, field, value) => {
    setTrainForm((prev) => ({
      ...prev,
      coaches: prev.coaches.map((c, idx) =>
        idx === index ? { ...c, [field]: Number(value) } : c
      ),
    }));
  };

  const handleSaveTrain = async (e) => {
    e.preventDefault();
    setFormError('');

    if (trainForm.runningDays.length === 0) {
      setFormError('Select at least one running day for the train schedule.');
      return;
    }

    setSavingTrain(true);
    try {
      const payload = {
        trainNumber: trainForm.trainNumber.trim(),
        trainName: trainForm.trainName.trim(),
        source: trainForm.source.trim(),
        destination: trainForm.destination.trim(),
        departureTime: trainForm.departureTime,
        arrivalTime: trainForm.arrivalTime,
        baseFare: Number(trainForm.baseFare),
        runningDays: trainForm.runningDays,
        routeStops: trainForm.routeStopsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        coaches: trainForm.coaches.map((c) => ({
          coachClass: c.coachClass,
          totalSeats: Number(c.totalSeats),
          availableSeats: Number(c.availableSeats ?? c.totalSeats),
          fare: Number(c.fare),
        })),
      };

      if (editingTrainId) {
        await trainService.updateTrain(editingTrainId, payload);
      } else {
        await trainService.createTrain(payload);
      }
      setTrainModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setFormError(extractErrorMessage(err, 'Failed to save train record.'));
    } finally {
      setSavingTrain(false);
    }
  };

  const handleConfirmDeleteTrain = async () => {
    if (!deleteTarget) return;
    setDeletingTrain(true);
    try {
      await trainService.deleteTrain(deleteTarget._id);
      setDeleteTarget(null);
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete train record.'));
    } finally {
      setDeletingTrain(false);
    }
  };

  const filteredTrains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return trains;
    return trains.filter(
      (t) =>
        String(t.trainNumber || '').toLowerCase().includes(q) ||
        String(t.trainName || '').toLowerCase().includes(q) ||
        String(t.source || '').toLowerCase().includes(q) ||
        String(t.destination || '').toLowerCase().includes(q)
    );
  }, [trains, searchQuery]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus =
        bookingStatusFilter === 'all' ||
        String(b.status || '').toLowerCase() === bookingStatusFilter;
      const pnr = String(b.pnr || b._id || '').toLowerCase();
      const customer = String(b.user?.name || b.user?.email || '').toLowerCase();
      const trainName = String(b.train?.trainName || b.trainNumber || '').toLowerCase();
      const matchesSearch =
        !q || pnr.includes(q) || customer.includes(q) || trainName.includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [bookings, bookingStatusFilter, searchQuery]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.role || '').toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Administrator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Centralized management of train schedules, customer bookings, and registered
            users.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={loadDashboardData} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button type="button" onClick={openAddTrainModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add New Train
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Users
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Users className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : stats.totalUsers}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Bookings
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Ticket className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : stats.totalBookings}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Available Trains
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rail-50 text-rail-600">
              <TrainFront className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : stats.totalTrains}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Confirmed Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <IndianRupee className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : formatCurrency(stats.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="card overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'trains', label: `Trains & Schedules (${trains.length})` },
              { id: 'bookings', label: `Bookings (${bookings.length})` },
              { id: 'users', label: `Registered Users (${users.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-rail-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab === 'bookings' && (
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="input-field w-auto py-2 text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="input-field py-2 pl-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Loading records...
            </div>
          ) : activeTab === 'trains' ? (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Train</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Running Days</th>
                  <th className="px-4 py-3">Base Fare</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredTrains.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No train records found.
                    </td>
                  </tr>
                ) : (
                  filteredTrains.map((train) => (
                    <tr key={train._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{train.trainName}</p>
                        <p className="font-mono text-xs text-rail-600">
                          #{train.trainNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {train.source} → {train.destination}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {train.departureTime} – {train.arrivalTime}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {(train.runningDays || []).map((d) => (
                            <span
                              key={d}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(train.baseFare)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditTrainModal(train)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-rail-600"
                            title="Update train"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(train)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete train"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : activeTab === 'bookings' ? (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">PNR</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Train</th>
                  <th className="px-4 py-3">Journey Date</th>
                  <th className="px-4 py-3">Coach &amp; Seats</th>
                  <th className="px-4 py-3">Total Fare</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      No booking records match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-800">
                        {b.pnr || b._id?.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {b.user?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-slate-500">{b.user?.email || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          #{b.train?.trainNumber || b.trainNumber}{' '}
                          {b.train?.trainName || b.trainName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.passengers?.length || 0} passenger(s)
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {formatDate(b.journeyDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-rail-700">
                        {b.coachClass} •{' '}
                        {b.allocatedSeats?.join(', ') ||
                          b.passengers?.map((p) => p.seatNumber).join(', ') ||
                          '—'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatCurrency(b.totalFare)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={b.status || 'Confirmed'} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                      No registered users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {u.name}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3.5 text-slate-600">{u.phone || '—'}</td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={u.role || 'customer'} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add / Edit Train Modal */}
      <Modal
        isOpen={trainModalOpen}
        onClose={() => !savingTrain && setTrainModalOpen(false)}
        title={editingTrainId ? 'Update Train Record' : 'Add New Train'}
        maxWidth="max-w-2xl"
      >
        {formError && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSaveTrain} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Train Number
              </label>
              <input
                type="text"
                required
                value={trainForm.trainNumber}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, trainNumber: e.target.value }))
                }
                placeholder="e.g., 12951"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Train Name
              </label>
              <input
                type="text"
                required
                value={trainForm.trainName}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, trainName: e.target.value }))
                }
                placeholder="e.g., Mumbai Rajdhani Express"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Origin Station
              </label>
              <input
                type="text"
                required
                value={trainForm.source}
                onChange={(e) => setTrainForm((p) => ({ ...p, source: e.target.value }))}
                placeholder="e.g., New Delhi"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Destination Station
              </label>
              <input
                type="text"
                required
                value={trainForm.destination}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, destination: e.target.value }))
                }
                placeholder="e.g., Mumbai Central"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Departure Time
              </label>
              <input
                type="time"
                required
                value={trainForm.departureTime}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, departureTime: e.target.value }))
                }
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Arrival Time
              </label>
              <input
                type="time"
                required
                value={trainForm.arrivalTime}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, arrivalTime: e.target.value }))
                }
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Base Fare (INR)
              </label>
              <input
                type="number"
                required
                min={50}
                value={trainForm.baseFare}
                onChange={(e) =>
                  setTrainForm((p) => ({ ...p, baseFare: e.target.value }))
                }
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Intermediate Stops (comma-separated, optional)
            </label>
            <input
              type="text"
              value={trainForm.routeStopsText}
              onChange={(e) =>
                setTrainForm((p) => ({ ...p, routeStopsText: e.target.value }))
              }
              placeholder="e.g., Kota, Vadodara, Surat"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Running Days
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const active = trainForm.runningDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleRunningDay(day)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-rail-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Coach Categories, Seats &amp; Fares
            </label>
            <div className="space-y-2 rounded-xl border border-slate-200 p-3">
              {trainForm.coaches.map((coach, idx) => (
                <div
                  key={coach.coachClass}
                  className="grid grid-cols-3 items-center gap-3 text-xs"
                >
                  <span className="font-bold text-slate-800">{coach.coachClass}</span>
                  <div>
                    <span className="mb-0.5 block text-[11px] text-slate-500">
                      Available Seats
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={coach.availableSeats}
                      onChange={(e) => {
                        const val = e.target.value;
                        handleCoachChange(idx, 'availableSeats', val);
                        if (!editingTrainId) handleCoachChange(idx, 'totalSeats', val);
                      }}
                      className="input-field py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <span className="mb-0.5 block text-[11px] text-slate-500">
                      Fare (INR)
                    </span>
                    <input
                      type="number"
                      min={50}
                      value={coach.fare}
                      onChange={(e) => handleCoachChange(idx, 'fare', e.target.value)}
                      className="input-field py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={savingTrain}
              onClick={() => setTrainModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingTrain} className="btn-primary">
              {savingTrain
                ? 'Saving...'
                : editingTrainId
                  ? 'Update Train'
                  : 'Create Train'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Train Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deletingTrain && setDeleteTarget(null)}
        title="Delete Train Record"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to remove{' '}
          <span className="font-bold text-slate-900">
            #{deleteTarget?.trainNumber} {deleteTarget?.trainName}
          </span>
          ?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={deletingTrain}
            onClick={() => setDeleteTarget(null)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deletingTrain}
            onClick={handleConfirmDeleteTrain}
            className="btn-danger"
          >
            {deletingTrain ? 'Deleting...' : 'Delete Train'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
