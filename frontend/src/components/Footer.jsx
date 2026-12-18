import { Link } from 'react-router-dom';
import { TrainFront } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-slate-700">
          <TrainFront className="h-5 w-5 text-rail-600" />
          <span className="text-sm font-bold text-slate-900">RailReserve</span>
          <span className="text-xs text-slate-500">
            — Centralized Train Ticket Booking & Management Portal
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
          <Link to="/trains" className="hover:text-rail-600">
            Train Schedule
          </Link>
          <Link to="/my-bookings" className="hover:text-rail-600">
            My Bookings
          </Link>
          <span>MERN Stack Application</span>
        </div>
      </div>
    </footer>
  );
}
