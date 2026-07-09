const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333';

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('readbook_token') : null;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Ocorreu um erro no servidor');
  }

  return response.json();
}

export const api = {
  // Autenticação
  async login(email: string, password?: string) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      localStorage.setItem('readbook_token', data.token);
      localStorage.setItem('readbook_user', JSON.stringify(data.user));
    }
    return data;
  },

  async signUp(email: string, name: string, password?: string) {
    const data = await apiFetch('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, name, password }),
    });
    if (data.token) {
      localStorage.setItem('readbook_token', data.token);
      localStorage.setItem('readbook_user', JSON.stringify(data.user));
    }
    return data;
  },

  async googleLogin(token: string) {
    const data = await apiFetch('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
    if (data.token) {
      localStorage.setItem('readbook_token', data.token);
      localStorage.setItem('readbook_user', JSON.stringify(data.user));
    }
    return data;
  },

  logout() {
    localStorage.removeItem('readbook_token');
    localStorage.removeItem('readbook_user');
  },

  async updateDailyGoal(dailyGoal: number) {
    const data = await apiFetch('/auth/goal', {
      method: 'POST',
      body: JSON.stringify({ dailyGoal }),
    });
    if (data.user) {
      localStorage.setItem('readbook_user', JSON.stringify(data.user));
    }
    return data;
  },

  // Logs de leitura
  async createLog(googleBookId: string, stoppedPage: number, notes?: string | null) {
    return apiFetch('/logs', {
      method: 'POST',
      body: JSON.stringify({ googleBookId, stoppedPage, notes }),
    });
  },

  // Busca e detalhes de livros (Proxy do Google Books via API)
  getSearchUrl(query: string) {
    return `${API_URL}/books/search?q=${encodeURIComponent(query)}`;
  },

  getDetailsUrl(id: string) {
    return `${API_URL}/books/${id}`;
  },

  getHeatmapUrl() {
    return `${API_URL}/logs/heatmap`;
  },

  getHistoryUrl(googleBookId: string) {
    return `${API_URL}/logs/history/${googleBookId}`;
  },

  getTrackedBooksUrl() {
    return `${API_URL}/logs/books`;
  },
};
