const STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  admin: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  customer: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export default function StatusBadge({ value }) {
  const normalized = String(value || '').toLowerCase();
  const styleClass =
    STYLES[normalized] || 'bg-slate-100 text-slate-700 ring-slate-500/20';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${styleClass}`}
    >
      {value || 'Unknown'}
    </span>
  );
}
