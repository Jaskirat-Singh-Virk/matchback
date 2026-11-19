// Props: type ('lost' | 'found'), status ('open' | 'returned')
export default function TypeBadge({ type, status }) {
  if (status === 'returned') return <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Returned</span>;
  const styles = type === 'lost' ? 'border-orange-200 bg-orange-50 text-lost' : 'border-teal-200 bg-teal-50 text-found';
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}>{type === 'lost' ? 'Lost' : 'Found'}</span>;
}
