import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import Field from '../components/Field';
import ErrorMessage from '../components/ErrorMessage';
import { CATEGORIES } from '../constants';

const today = () => new Date().toISOString().slice(0, 10);

const validate = (v) => {
  const e = {};
  if (v.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
  if (v.description.trim().length < 10) e.description = 'Describe the item in at least 10 characters';
  if (!v.category) e.category = 'Choose a category';
  if (!v.location.trim()) e.location = 'Say where it was lost or found';
  if (!v.date) e.date = 'Pick a date';
  else if (v.date > today()) e.date = 'Date cannot be in the future';
  if (v.type === 'found') {
    if (v.verificationQuestion.trim().length < 5) e.verificationQuestion = 'Write a question only the owner can answer';
    if (!v.verificationAnswer.trim()) e.verificationAnswer = 'Enter the correct answer';
  }
  return e;
};

export default function PostItem() {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    type: 'lost', title: '', description: '', category: '', location: '', date: today(),
    verificationQuestion: '', verificationAnswer: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true); setServerError('');
    try {
      const item = await api('/items', { method: 'POST', body: values });
      navigate(`/items/${item._id}`);
    } catch (err) { setServerError(err.message); setSubmitting(false); }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-3xl font-bold">Post an item</h1>
      <p className="mb-6 text-slate-600">Once posted, MatchBack looks for the best matches right away.</p>

      <form onSubmit={submit} noValidate className="card space-y-4">
        <ErrorMessage message={serverError} />

        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Item type">
          {['lost', 'found'].map((t) => (
            <button type="button" key={t} role="radio" aria-checked={values.type === t} onClick={() => setValues({ ...values, type: t })}
              className={`rounded-md border-2 px-4 py-3 text-sm font-semibold ${values.type === t ? (t === 'lost' ? 'border-lost bg-orange-50 text-lost' : 'border-found bg-teal-50 text-found') : 'border-slate-200 text-slate-600'}`}>
              {t === 'lost' ? 'I lost something' : 'I found something'}
            </button>
          ))}
        </div>

        <Field label="Item name" name="title" value={values.title} onChange={onChange} error={errors.title} placeholder="Black Dell laptop bag" />
        <Field label="Description" name="description" as="textarea" rows="4" value={values.description} onChange={onChange} error={errors.description} placeholder="Colour, brand, marks, what was inside" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" name="category" as="select" value={values.category} onChange={onChange} error={errors.category}>
            <option value="">Select…</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Field>
          <Field label={values.type === 'lost' ? 'Date lost' : 'Date found'} name="date" type="date" max={today()} value={values.date} onChange={onChange} error={errors.date} />
        </div>
        <Field label={values.type === 'lost' ? 'Where did you lose it?' : 'Where did you find it?'} name="location" value={values.location} onChange={onChange} error={errors.location} placeholder="Library second floor" />

        {values.type === 'found' && (
          <fieldset className="space-y-4 rounded-md border border-teal-200 bg-teal-50/50 p-4">
            <legend className="px-1 text-sm font-semibold text-found">Ownership check</legend>
            <p className="text-sm text-slate-600">Ask something only the real owner would know. Do not put the answer in the description. Only you can see the answer.</p>
            <Field label="Question" name="verificationQuestion" value={values.verificationQuestion} onChange={onChange} error={errors.verificationQuestion} placeholder="What wallpaper is on the phone?" />
            <Field label="Correct answer (kept hidden)" name="verificationAnswer" value={values.verificationAnswer} onChange={onChange} error={errors.verificationAnswer} />
          </fieldset>
        )}

        <button className="btn-primary" disabled={submitting}>{submitting ? 'Posting…' : 'Post item'}</button>
      </form>
    </div>
  );
}
