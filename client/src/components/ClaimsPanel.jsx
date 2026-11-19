import { useState } from 'react';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

const tone = { pending: 'text-amber-700 bg-amber-50', approved: 'text-found bg-teal-50', rejected: 'text-slate-600 bg-slate-100' };

// Props: itemId, onDecision (callback to refresh the parent)
export default function ClaimsPanel({ itemId, onDecision }) {
  const { data: claims, loading, error, refetch } = useFetch(`/items/${itemId}/claims`);
  const [actionError, setActionError] = useState('');

  const decide = async (id, status) => {
    setActionError('');
    try { await api(`/claims/${id}`, { method: 'PATCH', body: { status } }); await refetch(); onDecision(); }
    catch (err) { setActionError(err.message); }
  };

  if (loading && !claims) return <Loader label="Loading claims" />;

  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">Claims ({claims?.length || 0})</h2>
      <ErrorMessage message={error || actionError} onRetry={error ? refetch : undefined} />
      {claims?.length === 0 && <p className="card text-sm text-slate-600">No claims yet. You will see them here when someone answers your question.</p>}
      <div className="space-y-3">
        {claims?.map((c) => (
          <div key={c._id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{c.claimant.name}</p>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${tone[c.status]}`}>{c.status}</span>
            </div>
            <p className="mt-2 text-sm">Their answer: <span className="font-semibold">{c.answer}</span></p>
            <p className={`text-sm font-semibold ${c.answerMatched ? 'text-found' : 'text-lost'}`}>
              {c.answerMatched ? 'Matches your hidden answer' : 'Does not match your hidden answer'}
            </p>
            {c.message && <p className="mt-1 text-sm text-slate-600">"{c.message}"</p>}
            {c.status === 'pending' && (
              <div className="mt-3 flex gap-2">
                <button className="btn-primary" onClick={() => decide(c._id, 'approved')}>Approve and share my contact</button>
                <button className="btn-ghost" onClick={() => decide(c._id, 'rejected')}>Reject</button>
              </div>
            )}
            {c.status === 'approved' && <p className="mt-2 text-sm text-slate-600">Contact: {c.claimant.email}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
