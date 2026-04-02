import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Request interceptor - attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('threadhub_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || 'Something went wrong';
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem('threadhub_token');
      // Let auth store handle redirect
      window.dispatchEvent(new Event('auth:logout'));
    } else if (status === 429) {
      toast.error('Too many requests. Please slow down.');
    } else if (status >= 500) {
      toast.error('Server error. Please try again.');
    }

    return Promise.reject({ ...error, message });
  }
);

export default api;

// ---- Typed API helpers ----

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  refresh: () => api.post('/auth/refresh'),
};

export const threadAPI = {
  create: (data) => api.post('/threads', data),
  get: (id) => api.get(`/threads/${id}`),
  update: (id, data) => api.put(`/threads/${id}`, data),
  delete: (id) => api.delete(`/threads/${id}`),
  like: (id) => api.post(`/threads/${id}/like`),
  share: (id) => api.post(`/threads/${id}/share`),
};

export const feedAPI = {
  global: (params) => api.get('/feed/global', { params }),
  following: (params) => api.get('/feed/following', { params }),
  trending: (params) => api.get('/feed/trending', { params }),
  tags: () => api.get('/feed/tags'),
};

export const userAPI = {
  getProfile: (username) => api.get(`/users/${username}`),
  updateProfile: (data) => api.put('/users/me', data),
  follow: (username) => api.post(`/users/${username}/follow`),
  getThreads: (username, params) => api.get(`/users/${username}/threads`, { params }),
  getSuggestions: () => api.get('/users/suggestions'),
  getFollowers: (username) => api.get(`/users/${username}/followers`),
  getFollowing: (username) => api.get(`/users/${username}/following`),
};

export const commentAPI = {
  getComments: (threadId, params) => api.get(`/comments/thread/${threadId}`, { params }),
  create: (threadId, data) => api.post(`/comments/thread/${threadId}`, data),
  vote: (commentId, vote) => api.post(`/comments/${commentId}/vote`, { vote }),
  delete: (commentId) => api.delete(`/comments/${commentId}`),
};

export const searchAPI = {
  search: (params) => api.get('/search', { params }),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnread: () => api.get('/notifications/unread'),
  markRead: (ids) => api.post('/notifications/read', { ids }),
};

export const bookmarkAPI = {
  getAll: (params) => api.get('/bookmarks', { params }),
  toggle: (threadId) => api.post(`/bookmarks/${threadId}`),
};
