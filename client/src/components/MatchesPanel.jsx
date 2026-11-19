import useFetch from '../hooks/useFetch';
import MatchCard from './MatchCard';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';

// Props: itemId, type of the current item
export default function MatchesPanel({ itemId, type }) {
  const { data: matches, loading, error, refetch } = useFetch(`/items/${itemId}/matches`, { pollMs: 20000 });
  return (
    <section>
      <h2 className="text-xl font-semibold">Suggested matches</h2>
      <p className="mb-3 text-sm text-slate-600">
        {type === 'lost' ? 'Found items that look like yours, ranked by similarity.' : 'Lost reports that look like this item.'}
      </p>
      {loading && !matches ? <Loader label="Finding matches" /> : (
        <>
          <ErrorMessage message={error} onRetry={refetch} />
          {matches?.length === 0 && <p className="card text-sm text-slate-600">No likely matches yet. This list updates as new items are posted.</p>}
          <div className="grid gap-3 sm:grid-cols-2">{matches?.map((m) => <MatchCard key={m.item._id} match={m} />)}</div>
        </>
      )}
    </section>
  );
}
