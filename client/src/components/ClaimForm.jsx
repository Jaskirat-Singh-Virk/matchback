import { useState } from 'react';
import { api } from '../api';
import Field from './Field';
import ErrorMessage from './ErrorMessage';

// Props: item (found item with a verification question)
export default function ClaimForm({ item }) {
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return setFieldError('Answer the question to prove the item is yours');
    setFieldError(''); setServerError(''); setSubmitting(true);
    try {
      await api(`/items/${item._id}/claims`, { method: 'POST', body: { answer, message } });
      setSent(true);
    } catch (err) { setServerError(err.status === 409 || /duplicate|E11000/.test(err.message) ? 'You have already claimed this item.' : err.message); }
    finally { setSubmitting(false); }
  };

  if (sent) return <div className="card border-found bg-teal-50 text-found">Claim sent. The finder will review your answer. Check "My activity" for the decision.</div>;

  return (
    <form onSubmit={submit} noValidate className="card space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Is this yours?</h2>
        <p className="text-sm text-slate-600">The finder set a question only the real owner can answer.</p>
      </div>
      <ErrorMessage message={serverError} />
      <p className="rounded bg-slate-50 p-3 text-sm font-semibold">{item.verificationQuestion}</p>
      <Field label="Your answer" name="answer" value={answer} onChange={(e) => setAnswer(e.target.value)} error={fieldError} />
      <Field label="Message to the finder (optional)" name="message" as="textarea" rows="2" maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} />
      <button className="btn-primary" disabled={submitting}>{submitting ? 'Sending…' : 'Send claim'}</button>
    </form>
  );
}
