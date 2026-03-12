import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthAPI, ReportsAPI, RewardsAPI, NotificationsAPI } from '../services/api';

// ══════════════════════════════════════════════════════════════════════════
// AUTH STORE
// ══════════════════════════════════════════════════════════════════════════
export const useAuthStore = create((set, get) => ({
  user:    null,
  token:   null,
  loading: false,
  error:   null,

  init: async () => {
    try {
      const token = await AsyncStorage.getItem('uv_token');
      if (!token) return;
      set({ token });
      const res = await AuthAPI.getMe();
      set({ user: res.user });
    } catch {
      await AsyncStorage.removeItem('uv_token');
      set({ token: null, user: null });
    }
  },

  sendOTP: async (phone) => {
    set({ loading: true, error: null });
    try {
      const res = await AuthAPI.sendOTP(phone);
      set({ loading: false });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  verifyOTP: async (phone, otp, fcmToken) => {
    set({ loading: true, error: null });
    try {
      const res = await AuthAPI.verifyOTP(phone, otp, fcmToken);
      await AsyncStorage.setItem('uv_token', res.token);
      set({ user: res.user, token: res.token, loading: false });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  googleAuth: async (idToken, fcmToken) => {
    set({ loading: true, error: null });
    try {
      const res = await AuthAPI.googleAuth(idToken, fcmToken);
      await AsyncStorage.setItem('uv_token', res.token);
      set({ user: res.user, token: res.token, loading: false });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await AuthAPI.updateProfile(data);
      set({ user: res.user, loading: false });
      return res;
    } catch (err) {
      set({ loading: false, error: err.message });
      throw err;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('uv_token');
    set({ user: null, token: null });
  },

  updateCredits: (credits) => set(state => ({
    user: state.user ? { ...state.user, credits } : null
  })),
}));

// ══════════════════════════════════════════════════════════════════════════
// REPORTS / FEED STORE
// ══════════════════════════════════════════════════════════════════════════
export const useFeedStore = create((set, get) => ({
  posts:      [],
  myReports:  [],
  loading:    false,
  refreshing: false,
  page:       1,
  hasMore:    true,
  activeTab:  'for-you',
  coords:     null,

  setTab: (tab) => {
    set({ activeTab: tab, posts: [], page: 1, hasMore: true });
    get().fetchFeed(true);
  },

  setCoords: (coords) => set({ coords }),

  fetchFeed: async (reset = false) => {
    const { activeTab, page, loading, coords } = get();
    if (loading || (!reset && !get().hasMore)) return;

    const currentPage = reset ? 1 : page;
    set({ loading: true, ...(reset && { refreshing: true }) });

    try {
      const res = await ReportsAPI.getFeed(activeTab, currentPage, coords);
      const posts = res.reports || [];
      set(state => ({
        posts:    reset ? posts : [...state.posts, ...posts],
        page:     currentPage + 1,
        hasMore:  posts.length === 10,
        loading:  false,
        refreshing: false,
      }));
    } catch {
      set({ loading: false, refreshing: false });
    }
  },

  fetchMyReports: async () => {
    try {
      const res = await ReportsAPI.getMy();
      set({ myReports: res.reports });
    } catch {}
  },

  addPost: (report) => set(state => ({ posts: [report, ...state.posts] })),

  toggleLike: (reportId) => set(state => ({
    posts: state.posts.map(p =>
      p._id === reportId
        ? { ...p, upvotes: p.upvoted ? p.upvotes.filter(u => u !== 'me') : [...p.upvotes, 'me'], upvoted: !p.upvoted }
        : p
    )
  })),
}));

// ══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS STORE
// ══════════════════════════════════════════════════════════════════════════
export const useNotifStore = create((set) => ({
  notifications: [],
  unreadCount:   0,
  loading:       false,

  fetch: async () => {
    set({ loading: true });
    try {
      const res = await NotificationsAPI.getAll();
      set({ notifications: res.notifications, unreadCount: res.unreadCount, loading: false });
    } catch { set({ loading: false }); }
  },

  markRead: async (id) => {
    await NotificationsAPI.markRead(id);
    set(state => ({
      notifications: state.notifications.map(n => n._id === id ? { ...n, isRead: true } : n),
      unreadCount:   Math.max(0, state.unreadCount - 1),
    }));
  },

  markAll: async () => {
    await NotificationsAPI.markAll();
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount:   0,
    }));
  },

  addNew: (notif) => set(state => ({
    notifications: [notif, ...state.notifications],
    unreadCount:   state.unreadCount + 1,
  })),
}));

// ══════════════════════════════════════════════════════════════════════════
// REWARDS STORE
// ══════════════════════════════════════════════════════════════════════════
export const useRewardsStore = create((set) => ({
  rewards:  [],
  history:  [],
  credits:  0,
  loading:  false,

  fetch: async () => {
    set({ loading: true });
    try {
      const res = await RewardsAPI.getAll();
      set({ rewards: res.rewards, credits: res.credits, loading: false });
    } catch { set({ loading: false }); }
  },

  redeem: async (rewardId) => {
    const res = await RewardsAPI.redeem(rewardId);
    set({ credits: res.credits });
    return res;
  },
}));
