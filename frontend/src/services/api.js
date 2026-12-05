const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {})
    },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Erro HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getAuthStatus() {
    return request('/api/auth/status');
  },
  loginGm(password) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  },
  logoutGm() {
    return request('/api/auth/logout', {
      method: 'POST'
    });
  },
  getSession(sessionId) {
    return request(`/api/sessions/${encodeURIComponent(sessionId)}`);
  },
  saveSessionState(sessionId, state, extraEvent = null) {
    return request(`/api/sessions/${encodeURIComponent(sessionId)}/state`, {
      method: 'PUT',
      body: JSON.stringify({ state, extra_event: extraEvent })
    });
  },
  resetSession(sessionId) {
    return request(`/api/sessions/${encodeURIComponent(sessionId)}/reset`, {
      method: 'POST'
    });
  },
  uploadAsset(file, category = 'token') {
    const form = new FormData();
    form.append('file', file);
    form.append('category', category);
    return request('/api/assets/upload', {
      method: 'POST',
      body: form
    });
  },
  deleteAssetByUrl(url) {
    return request('/api/assets/delete-by-url', {
      method: 'POST',
      body: JSON.stringify({ url })
    });
  }
};
