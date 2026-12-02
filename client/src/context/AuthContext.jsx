import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshSession, setAccessToken, setAuthFailureHandler } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true); // true while we restore the session

  // On first load, the refresh cookie (if any) gives us a new access token and the user
  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));
    refreshSession()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const authenticate = useCallback(async (path, body) => {
    const data = await api(path, { method: 'POST', body });
    setAccessToken(data.accessToken);
    setUser(data.user);
  }, []);

  const login = useCallback((creds) => authenticate('/auth/login', creds), [authenticate]);
  const register = useCallback((info) => authenticate('/auth/register', info), [authenticate]);

  const logout = useCallback(() => {
    api('/auth/logout', { method: 'POST' }).catch(() => {}); // ends the session on the server
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, checking, login, register, logout }), [user, checking, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
