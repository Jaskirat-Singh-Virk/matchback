import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const tone = { pending: 'text-amber-700 bg-amber-50', approved: 'text-found bg-teal-50', rejected: 'text-slate-600 bg-slate-100' };

export default function MyActivity() {
  const items = useFetch('/items?mine=true', { pollMs: 20000 });
  const claims = useFetch('/claims/mine', { pollMs: 20000 });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="mb-4 text-3xl font-bold">My posts</h1>
        <ErrorMessage message={items.error} onRetry={items.refetch} />
        {items.loading && !items.data ? <Loader /> : items.data?.length === 0 ? (
          <p className="card text-slate-600">You have not posted anything. <Link to="/post" className="font-semibold text-brand">Post an item</Link>.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.data?.map((i) => <ItemCard key={i._id} item={i} />)}</div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">My claims</h2>
        <ErrorMessage message={claims.error} onRetry={claims.refetch} />
        {claims.loading && !claims.data ? <Loader /> : claims.data?.length === 0 ? (
          <p className="card text-slate-600">You have not claimed any found item yet.</p>
        ) : (
          <div className="space-y-3">
            {claims.data?.map((c) => (
              <div key={c._id} className="card flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link to={`/items/${c.item?._id}`} className="font-semibold hover:text-brand">{c.item?.title || 'Item removed'}</Link>
                  <p className="text-xs text-slate-500">{c.item?.location} · found by {c.item?.createdBy?.name}</p>
                  {c.status === 'approved' && c.item?.createdBy?.email && (
                    <p className="mt-1 text-sm text-found">Approved. Contact the finder: {c.item.createdBy.email}</p>
                  )}
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${tone[c.status]}`}>{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
