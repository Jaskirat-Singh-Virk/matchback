import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { CATEGORIES } from '../constants';

export default function Browse() {
  const [filters, setFilters] = useState({ type: '', category: '', search: '', showReturned: false });
  const debouncedSearch = useDebounce(filters.search);

  const params = new URLSearchParams(
    Object.entries({ ...filters, search: debouncedSearch }).filter(([, v]) => v !== '' && v !== false)
  ).toString();
  const { data: items, loading, error, refetch } = useFetch(`/items?${params}`, { pollMs: 20000 });

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Lost something? Found something?</h1>
          <p className="text-slate-600">Post it and MatchBack suggests the most likely match.</p>
        </div>
        <Link to="/post" className="btn-primary">Post an item</Link>
      </div>

      <div className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder="Search by name, place or detail" aria-label="Search" value={filters.search} onChange={set('search')} />
        <select className="input" aria-label="Lost or found" value={filters.type} onChange={set('type')}>
          <option value="">Lost and found</option><option value="lost">Lost only</option><option value="found">Found only</option>
        </select>
        <select className="input" aria-label="Category" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.showReturned} onChange={set('showReturned')} /> Include returned items</label>
      </div>

      <ErrorMessage message={error} onRetry={refetch} />
      {loading && !items ? <Loader label="Loading items" /> : items?.length === 0 ? (
        <div className="card text-center text-slate-600">
          <p className="font-semibold">Nothing matches these filters.</p>
          <p className="text-sm">Clear a filter, or <Link to="/post" className="font-semibold text-brand">post an item</Link>.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items?.map((i) => <ItemCard key={i._id} item={i} />)}</div>
      )}
    </div>
  );
}
