import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  TrainFront,
  ShieldCheck,
  TicketCheck,
  Clock,
  ArrowRight,
  MapPin,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const POPULAR_ROUTES = [
  { source: 'New Delhi', destination: 'Mumbai Central', tag: 'Rajdhani Corridor' },
  { source: 'Bengaluru', destination: 'Chennai Central', tag: 'Shatabdi Express' },
  { source: 'Kolkata', destination: 'New Delhi', tag: 'Duronto Route' },
  { source: 'Hyderabad', destination: 'Pune', tag: 'Deccan Line' },
];

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(today);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (source.trim()) params.set('source', source.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    if (date) params.set('date', date);
    navigate(`/trains?${params.toString()}`);
  };

  const handleQuickRoute = (route) => {
    const params = new URLSearchParams({
      source: route.source,
      destination: route.destination,
      date,
    });
    navigate(`/trains?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-rail-900 to-rail-800 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-rail-100">
                <TrainFront className="h-3.5 w-3.5" />
                Centralized Train Ticket Booking & Management
              </span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Book Your Rail Journey with Speed, Clarity &amp; Control.
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Explore live train schedules, select preferred coach categories, manage
                passenger reservations, and track your booking history from one unified
                platform.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/trains" className="btn-primary px-5 py-3 text-base">
                  Explore All Trains
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated ? (
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-base font-semibold text-white transition hover:bg-white/20"
                  >
                    Create Account
                  </Link>
                ) : isAdmin ? (
                  <Link
                    to="/admin"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-base font-semibold text-white transition hover:bg-white/20"
                  >
                    Open Admin Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/my-bookings"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-base font-semibold text-white transition hover:bg-white/20"
                  >
                    View My Bookings
                  </Link>
                )}
              </div>
            </div>

            {/* Search Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
                <h2 className="text-lg font-bold text-slate-900">Find Your Train</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter origin, destination, and travel date to view available trains.
                </p>

                <form onSubmit={handleSearch} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      From Station
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                        placeholder="e.g., New Delhi"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      To Station
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g., Mumbai Central"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Journey Date
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="date"
                        min={today}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="input-field pl-9"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary w-full py-3">
                    <Search className="h-4 w-4" />
                    Search Trains
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Popular Corridors</h2>
            <p className="mt-1 text-sm text-slate-600">
              Quickly jump to frequently searched routes across the RailReserve network.
            </p>
          </div>
          <Link
            to="/trains"
            className="text-sm font-semibold text-rail-600 hover:text-rail-700"
          >
            Browse full schedule →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_ROUTES.map((route) => (
            <button
              key={`${route.source}-${route.destination}`}
              type="button"
              onClick={() => handleQuickRoute(route)}
              className="card group p-5 text-left transition hover:border-rail-300 hover:shadow-md"
            >
              <span className="inline-block rounded-full bg-rail-50 px-2.5 py-0.5 text-[11px] font-semibold text-rail-700">
                {route.tag}
              </span>
              <p className="mt-3 text-base font-bold text-slate-900 group-hover:text-rail-700">
                {route.source}
              </p>
              <p className="text-xs text-slate-400">to</p>
              <p className="text-base font-bold text-slate-900 group-hover:text-rail-700">
                {route.destination}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">
              Built for Passengers &amp; Railway Administrators
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Everything required for structured train reservation workflows in one portal.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rail-50 text-rail-600">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Centralized Train Schedules
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Inspect train numbers, routes, departure &amp; arrival timings, and coach
                fares before booking.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <TicketCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Instant Seat Allocation &amp; Cancellations
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Add passenger profiles, pick coach classes, receive allocated seat numbers,
                and cancel tickets anytime from your history.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Role-Protected Admin Operations
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Dedicated JWT-secured dashboard for admins to add/update trains, monitor
                bookings, and review registered users.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
