import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile')
};

// Card endpoints
export const cardAPI = {
  getDueCards: (limit) => api.get(`/cards/due?limit=${limit || 20}`),
  reviewCard: (cardId, isCorrect) => api.post('/cards/review', { cardId, isCorrect }),
  getDecks: () => api.get('/cards/decks'),
  initializeDeck: (deckId) => api.post('/cards/decks/initialize', { deckId }),
  getStatistics: () => api.get('/cards/statistics'),
  createCard: (data) => api.post('/cards/create', data)
};

// Boss Fight endpoints
export const bossFightAPI = {
  start: (category, difficulty) => api.post('/boss-fight/start', { category, difficulty }),
  submitAnswer: (sessionId, cardId, isCorrect) =>
    api.post('/boss-fight/answer', { sessionId, cardId, isCorrect }),
  getStatus: (sessionId) => api.get(`/boss-fight/${sessionId}`),
  cancel: (sessionId) => api.delete(`/boss-fight/${sessionId}`)
};

// User endpoints
export const userAPI = {
  getStats: () => api.get('/user/stats'),
  getAchievements: () => api.get('/user/achievements'),
  getHistory: (limit) => api.get(`/user/history?limit=${limit || 50}`)
};

export default api;