// Fetch API wrapper. The short-lived access token lives only in memory (not in localStorage),
// and the long-lived refresh token is an HttpOnly cookie that JavaScript cannot read.
const API_URL = import.meta.env.VITE_API_URL;

let accessToken = null;
let onAuthFailure = () => {};

export const setAccessToken = (token) => { accessToken = token; };
export const setAuthFailureHandler = (fn) => { onAuthFailure = fn; };

// One plain request. "credentials: include" makes the browser send and store the refresh cookie.
async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

// Asks the server for a new access token using the refresh cookie.
// If several requests expire at the same moment, they all share ONE refresh call.
let refreshing = null;
export function refreshSession() {
  if (!refreshing) {
    refreshing = request('/auth/refresh', { method: 'POST' })
      .then(({ res, data }) => {
        if (!res.ok) throw new Error(data.message || 'Session expired');
        accessToken = data.accessToken;
        return data;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

const isAuthCall = (path) => /^\/auth\/(login|register|refresh|logout)/.test(path);

export async function api(path, options = {}) {
  let { res, data } = await request(path, options);

  // Access token expired: refresh once, then repeat the original request
  if (res.status === 401 && !isAuthCall(path)) {
    try {
      await refreshSession();
      ({ res, data } = await request(path, options));
    } catch {
      accessToken = null;
      onAuthFailure(); // refresh failed too, so the user must log in again
    }
  }

  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}
