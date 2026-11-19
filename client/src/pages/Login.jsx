import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import ErrorMessage from '../components/ErrorMessage';

const validate = (v) => {
  const e = {};
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email address';
  if (!v.password) e.password = 'Password is required';
  return e;
};

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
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
      await login(values);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) { setServerError(err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-3xl font-bold">Log in to MatchBack</h1>
      <p className="mb-6 text-slate-600">Get lost things back to the people who own them.</p>
      <form onSubmit={onSubmit} noValidate className="card space-y-4">
        <ErrorMessage message={serverError} />
        <Field label="Email" name="email" type="email" value={values.email} onChange={onChange} error={errors.email} autoComplete="email" />
        <Field label="Password" name="password" type="password" value={values.password} onChange={onChange} error={errors.password} autoComplete="current-password" />
        <button className="btn-primary w-full" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">New here? <Link to="/register" className="font-semibold text-brand">Create an account</Link></p>
    </div>
  );
}
