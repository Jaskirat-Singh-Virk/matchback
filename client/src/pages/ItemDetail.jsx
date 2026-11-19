import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import TypeBadge from '../components/TypeBadge';
import MatchesPanel from '../components/MatchesPanel';
import ClaimsPanel from '../components/ClaimsPanel';
import ClaimForm from '../components/ClaimForm';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, loading, error, refetch } = useFetch(`/items/${id}`);
  const [actionError, setActionError] = useState('');

  if (loading && !item) return <Loader label="Loading item" />;
  if (!item) return <div className="space-y-3"><ErrorMessage message={error || 'Item not found'} onRetry={refetch} /><Link to="/" className="btn-ghost">Back to browse</Link></div>;

  const isOwner = item.createdBy._id === user.id;

  const remove = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try { await api(`/items/${id}`, { method: 'DELETE' }); navigate('/my'); }
    catch (err) { setActionError(err.message); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link to="/" className="text-sm font-semibold text-brand">← Back to browse</Link>
      <ErrorMessage message={actionError} />

      <article className="card">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={item.type} status={item.status} />
          <span className="text-sm text-slate-500">{item.category}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{item.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {item.location} · {new Date(item.date).toLocaleDateString()} · posted by {isOwner ? 'you' : item.createdBy.name}
        </p>
        <p className="mt-4 whitespace-pre-line">{item.description}</p>
        {item.status === 'returned' && <p className="mt-4 rounded bg-teal-50 p-3 text-sm text-found">This item has been returned to its owner.</p>}
        {isOwner && <button onClick={remove} className="mt-4 text-sm font-semibold text-red-600 hover:underline">Delete this post</button>}
      </article>

      {isOwner ? (
        <>
          {item.status === 'open' && <MatchesPanel itemId={id} type={item.type} />}
          {item.type === 'found' && <ClaimsPanel itemId={id} onDecision={refetch} />}
        </>
      ) : (
        item.type === 'found' && item.status === 'open' && <ClaimForm item={item} />
      )}
      {!isOwner && item.type === 'lost' && item.status === 'open' && (
        <div className="card text-sm text-slate-600">
          Did you find this? <Link to="/post" className="font-semibold text-brand">Post it as a found item</Link>. If it matches, the owner will see it in their suggestions.
        </div>
      )}
    </div>
  );
}
