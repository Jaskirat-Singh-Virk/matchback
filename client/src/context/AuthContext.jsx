import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // true while we verify a saved token

  // Restore the session on first load
  useEffect(() => {
    const token = localStorage.getItem('fmc_token');
    if (!token) return setChecking(false);
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem('fmc_token'))
      .finally(() => setChecking(false));
  }, []);

  const authenticate = useCallback(async (path, body) => {
    const data = await api(path, { method: 'POST', body });
    localStorage.setItem('fmc_token', data.token);
    setUser(data.user);
  }, []);

  const login = useCallback((creds) => authenticate('/auth/login', creds), [authenticate]);
  const register = useCallback((info) => authenticate('/auth/register', info), [authenticate]);
  const logout = useCallback(() => { localStorage.removeItem('fmc_token'); setUser(null); }, []);

  const value = useMemo(() => ({ user, checking, login, register, logout }), [user, checking, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
