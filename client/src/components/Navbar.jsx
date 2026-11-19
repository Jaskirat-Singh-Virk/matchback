import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false); // mobile menu
  const navigate = useNavigate();

  const link = ({ isActive }) => `block rounded px-3 py-2 text-sm font-semibold ${isActive ? 'bg-white/15' : 'hover:bg-white/10'}`;
  const close = () => setOpen(false);
  const handleLogout = () => { logout(); close(); navigate('/login'); };

  return (
    <header className="relative bg-ink text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" onClick={close} className="font-display text-xl font-bold">MatchBack</Link>

        <button className="rounded p-2 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="mb-1 block h-0.5 w-5 bg-white" /><span className="mb-1 block h-0.5 w-5 bg-white" /><span className="block h-0.5 w-5 bg-white" />
        </button>

        <div className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-full z-10 flex-col gap-1 bg-ink px-4 pb-4 md:static md:flex md:flex-row md:items-center md:gap-2 md:p-0`}>
          {user ? (
            <>
              <NavLink to="/" end className={link} onClick={close}>Browse</NavLink>
              <NavLink to="/post" className={link} onClick={close}>Post an item</NavLink>
              <NavLink to="/my" className={link} onClick={close}>My activity</NavLink>
              <span className="px-3 py-2 text-sm text-slate-300">{user.name}</span>
              <button onClick={handleLogout} className="btn-ghost">Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link} onClick={close}>Log in</NavLink>
              <NavLink to="/register" className={link} onClick={close}>Create account</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
