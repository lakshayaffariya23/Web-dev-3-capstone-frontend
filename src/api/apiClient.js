const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://web-dev-3-capstone-backend.onrender.com/api';

// Helper to get stored tokens
export const getAccessToken = () => localStorage.getItem('findit_access_token');
export const getRefreshToken = () => localStorage.getItem('findit_refresh_token');

export const setTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem('findit_access_token', accessToken);
  if (refreshToken) localStorage.setItem('findit_refresh_token', refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem('findit_access_token');
  localStorage.removeItem('findit_refresh_token');
  localStorage.removeItem('findit_user');
};

// Flag to prevent multiple simultaneous refresh calls
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token) => {
  refreshSubscribers.map((cb) => cb(token));
  refreshSubscribers = [];
};

// Refresh token call
const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    throw new Error('No refresh token available');
  }

  const response = await fetch(`${API_BASE}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    clearTokens();
    throw new Error('Failed to refresh token');
  }

  const data = await response.json();
  setTokens(data.accessToken, data.refreshToken);
  return data.accessToken;
};

// Universal Fetch wrapper with JWT Access & Refresh Token handling
export const apiFetch = async (endpoint, options = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getAccessToken();
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  let response = await fetch(url, config);

  // If 401 Unauthorized, attempt to refresh token once
  if (response.status === 401 && getRefreshToken() && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh-token')) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const newAccessToken = await refreshAccessToken();
        isRefreshing = false;
        onTokenRefreshed(newAccessToken);

        // Retry original request with new token
        config.headers.Authorization = `Bearer ${newAccessToken}`;
        return await fetch(url, config);
      } catch (refreshErr) {
        isRefreshing = false;
        clearTokens();
        window.dispatchEvent(new Event('auth-logout'));
        return response;
      }
    } else {
      // Wait for refresh to complete then retry
      return new Promise((resolve) => {
        subscribeTokenRefresh(async (newToken) => {
          config.headers.Authorization = `Bearer ${newToken}`;
          resolve(await fetch(url, config));
        });
      });
    }
  }

  return response;
};

// Convenience methods
export const api = {
  get: async (endpoint) => {
    const res = await apiFetch(endpoint, { method: 'GET' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  post: async (endpoint, body) => {
    const res = await apiFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  put: async (endpoint, body) => {
    const res = await apiFetch(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  patch: async (endpoint, body) => {
    const res = await apiFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
  delete: async (endpoint, body) => {
    const res = await apiFetch(endpoint, {
      method: 'DELETE',
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },
};
