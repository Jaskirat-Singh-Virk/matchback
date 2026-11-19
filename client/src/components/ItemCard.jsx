import { Link } from 'react-router-dom';
import TypeBadge from './TypeBadge';

// Props: item
export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item._id}`} className={`card block border-l-4 transition hover:shadow-md ${item.type === 'lost' ? 'border-l-lost' : 'border-l-found'}`}>
      <div className="flex items-center gap-2">
        <TypeBadge type={item.type} status={item.status} />
        <span className="text-xs text-slate-500">{item.category}</span>
      </div>
      <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
      <p className="mt-3 text-xs text-slate-500">
        {item.location} · {new Date(item.date).toLocaleDateString()}{item.createdBy?.name ? ` · ${item.createdBy.name}` : ''}
      </p>
    </Link>
  );
}
