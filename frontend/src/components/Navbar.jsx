import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  TrainFront,
  Menu,
  X,
  LogOut,
  User,
  ShieldCheck,
  Ticket,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-rail-50 text-rail-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to={isAdmin ? '/admin' : '/'}
          className="flex items-center gap-2.5 text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rail-600 text-white shadow-sm">
            <TrainFront className="h-5 w-5" />
          </span>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Rail<span className="text-rail-600">Reserve</span>
            </span>
            <p className="hidden text-[11px] font-medium leading-none text-slate-500 sm:block">
              {isAdmin ? 'Administrator Portal' : 'Smart Train Reservations'}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {!isAdmin && (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/trains" className={navLinkClass}>
                Explore Trains
              </NavLink>
              {isAuthenticated && (
                <NavLink to="/my-bookings" className={navLinkClass}>
                  <Ticket className="h-4 w-4" />
                  My Bookings
                </NavLink>
              )}
            </>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin" end className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Admin Dashboard
              </NavLink>
              <NavLink to="/trains" className={navLinkClass}>
                Train Schedules
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop Auth Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-rail-600" />
                ) : (
                  <User className="h-4 w-4 text-rail-600" />
                )}
                <span className="text-xs font-semibold text-slate-800">
                  {user?.name}
                </span>
                <span className="rounded-full bg-rail-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rail-700">
                  {user?.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-secondary py-2">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {!isAdmin && (
              <>
                <NavLink
                  to="/"
                  end
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Home
                </NavLink>
                <NavLink
                  to="/trains"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Explore Trains
                </NavLink>
                {isAuthenticated && (
                  <NavLink
                    to="/my-bookings"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    <Ticket className="h-4 w-4" />
                    My Bookings
                  </NavLink>
                )}
              </>
            )}

            {isAdmin && (
              <>
                <NavLink
                  to="/admin"
                  end
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin Dashboard
                </NavLink>
                <NavLink
                  to="/trains"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Train Schedules
                </NavLink>
              </>
            )}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                  <p className="text-xs uppercase tracking-wide text-rail-600">{user?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary py-1.5 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary text-center"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
