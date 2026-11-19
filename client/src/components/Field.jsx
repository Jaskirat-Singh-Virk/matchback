// Reusable labelled input that shows its own validation error
export default function Field({ label, name, error, as = 'input', children, ...rest }) {
  const Tag = as;
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold">{label}</label>
      <Tag id={name} name={name} aria-invalid={!!error} className={`input ${error ? 'input-error' : ''}`} {...rest}>{children}</Tag>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
