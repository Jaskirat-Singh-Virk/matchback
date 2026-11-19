import { Link } from 'react-router-dom';
import TypeBadge from './TypeBadge';

// Props: match = { score, reasons, item }
export default function MatchCard({ match }) {
  const { score, reasons, item } = match;
  const tone = score >= 70 ? 'bg-found' : score >= 45 ? 'bg-amber-500' : 'bg-slate-400';
  return (
    <Link to={`/items/${item._id}`} className="card block transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <TypeBadge type={item.type} status={item.status} />
          <h3 className="mt-1 truncate text-base font-semibold">{item.title}</h3>
          <p className="text-xs text-slate-500">{item.location} · {new Date(item.date).toLocaleDateString()}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-2xl font-bold">{score}%</p>
          <p className="text-xs text-slate-500">match</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${tone}`} style={{ width: `${score}%` }} /></div>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {reasons.map((r) => <li key={r} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{r}</li>)}
      </ul>
    </Link>
  );
}
