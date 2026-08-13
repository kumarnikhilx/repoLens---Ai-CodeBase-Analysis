/**
 * Contains functions to talk to our backend server.
 * This is how the frontend sends and receives data.
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const userInfo = localStorage.getItem('userInfo');
  if (userInfo) {
    const parsed = JSON.parse(userInfo);
    if (parsed.token) {
      headers.Authorization = `Bearer ${parsed.token}`;
    }
  }
  return headers;
};

export const apiClient = {
  async register(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to register');
    return data;
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to login');
    return data;
  },

  async submitUrlForAnalysis(url) {
    const res = await fetch(`${API_BASE_URL}/analysis`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to submit analysis');
    return data;
  },

  async getAnalysisHistory() {
    const res = await fetch(`${API_BASE_URL}/analysis`, { 
      method: 'GET',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to fetch history');
    return data;
  },

  async getAnalysisById(id) {
    const res = await fetch(`${API_BASE_URL}/analysis/${id}`, { 
      method: 'GET',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to fetch analysis');
    return data;
  },
  
  async deleteAnalysis(id) {
    const res = await fetch(`${API_BASE_URL}/analysis/${id}`, { 
      method: 'DELETE',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to delete analysis');
    return data;
  }
};
