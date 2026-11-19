import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import ErrorMessage from '../components/ErrorMessage';

const validate = (v) => {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (v.password.length < 6) e.password = 'Password must be at least 6 characters';
  else if (!/\d/.test(v.password)) e.password = 'Include at least one number';
  if (v.confirm !== v.password) e.confirm = 'Passwords do not match';
  return e;
};

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true); setServerError('');
    try {
      await register({ name: values.name, email: values.email, password: values.password });
      navigate('/', { replace: true });
    } catch (err) { setServerError(err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-3xl font-bold">Create your account</h1>
      <p className="mb-6 text-slate-600">One account to report lost items, post found ones, and claim yours.</p>
      <form onSubmit={onSubmit} noValidate className="card space-y-4">
        <ErrorMessage message={serverError} />
        <Field label="Full name" name="name" value={values.name} onChange={onChange} error={errors.name} />
        <Field label="Email" name="email" type="email" value={values.email} onChange={onChange} error={errors.email} />
        <Field label="Password" name="password" type="password" value={values.password} onChange={onChange} error={errors.password} />
        <Field label="Confirm password" name="confirm" type="password" value={values.confirm} onChange={onChange} error={errors.confirm} />
        <button className="btn-primary w-full" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">Already registered? <Link to="/login" className="font-semibold text-brand">Log in</Link></p>
    </div>
  );
}
