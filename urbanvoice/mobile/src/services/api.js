import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── CONFIG ─────────────────────────────────────────────────────────────────
// Change this to your deployed backend URL for production
export const BASE_URL = __DEV__
  ? 'http://10.0.2.2:5000/api'   // Android emulator
  : 'https://your-backend.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── AUTH INTERCEPTOR: attach JWT automatically ────────────────────────────
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('uv_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── RESPONSE INTERCEPTOR: global error handling ───────────────────────────
api.interceptors.response.use(
  res => res.data,
  async err => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('uv_token');
      // App will detect missing token and redirect to login
    }
    const message = err.response?.data?.message || err.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

// ══════════════════════════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════════════════════════
export const AuthAPI = {
  sendOTP:    (phone)               => api.post('/auth/send-otp',    { phone }),
  verifyOTP:  (phone, otp, fcmToken)=> api.post('/auth/verify-otp',  { phone, otp, fcmToken }),
  googleAuth: (idToken, fcmToken)   => api.post('/auth/google',      { idToken, fcmToken }),
  getMe:      ()                    => api.get('/auth/me'),
  updateProfile: (data)             => {
    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (k === 'avatar' && v?.uri) {
        form.append('avatar', { uri: v.uri, type: v.type || 'image/jpeg', name: v.name || 'avatar.jpg' });
      } else if (v !== undefined) {
        form.append(k, typeof v === 'object' ? JSON.stringify(v) : v);
      }
    });
    return api.put('/auth/profile', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

// ══════════════════════════════════════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════════════════════════════════════
export const ReportsAPI = {
  getFeed: (tab, page = 1, coords)  => api.get('/feed', {
    params: { tab, page, limit: 10, ...(coords && { lat: coords.lat, lng: coords.lng }) }
  }),
  getAll: (params)                  => api.get('/reports', { params }),
  getMy:  ()                        => api.get('/reports/my'),
  getOne: (id)                      => api.get(`/reports/${id}`),
  track:  (trackingId)              => api.get(`/reports/track/${trackingId}`),

  create: (data) => {
    const form = new FormData();
    form.append('category',        data.category);
    form.append('priority',        data.priority);
    form.append('description',     data.description);
    form.append('locationName',    data.locationName);
    form.append('locationAddress', data.locationAddress || data.locationName);
    form.append('lat',             String(data.lat));
    form.append('lng',             String(data.lng));
    data.images?.forEach((img, i) => {
      form.append('images', { uri: img.uri, type: img.type || 'image/jpeg', name: img.name || `img_${i}.jpg` });
    });
    return api.post('/reports', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  upvote:     (id)              => api.put(`/reports/${id}/upvote`),
  save:       (id)              => api.put(`/reports/${id}/save`),
  comment:    (id, text)        => api.post(`/reports/${id}/comments`, { text }),
  rate:       (id, rating, feedback) => api.post(`/reports/${id}/rate`, { rating, feedback }),
  updateStatus: (id, status, note)  => api.put(`/reports/${id}/status`, { status, note }),
  getLeaderboard: (city)        => api.get('/reports/leaderboard', { params: { city } }),
};

// ══════════════════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════════════════
export const UsersAPI = {
  getProfile:  (id)    => api.get(`/users/${id}`),
  follow:      (id)    => api.put(`/users/${id}/follow`),
  search:      (q)     => api.get('/users/search', { params: { q } }),
  leaderboard: (city)  => api.get('/users/leaderboard', { params: { city } }),
};

// ══════════════════════════════════════════════════════════════════════════
// REWARDS
// ══════════════════════════════════════════════════════════════════════════
export const RewardsAPI = {
  getAll:   ()         => api.get('/rewards'),
  redeem:   (rewardId) => api.post('/rewards/redeem', { rewardId }),
  history:  ()         => api.get('/rewards/history'),
};

// ══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════
export const NotificationsAPI = {
  getAll:   () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAll:  () => api.put('/notifications/read-all'),
};

export default api;
