import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '@/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      setAuth: (user, token) => {
        localStorage.setItem('threadhub_token', token);
        set({ user, token, isAuthenticated: true });
      },

      updateUser: (updates) => {
        set((state) => ({ user: { ...state.user, ...updates } }));
      },

      logout: () => {
        localStorage.removeItem('threadhub_token');
        set({ user: null, token: null, isAuthenticated: false });
      },

      signup: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authAPI.signup(data);
          get().setAuth(res.data.user, res.data.token);
          return { success: true };
        } catch (err) {
          return { success: false, error: err.message };
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authAPI.login(data);
          get().setAuth(res.data.user, res.data.token);
          return { success: true };
        } catch (err) {
          return { success: false, error: err.message };
        } finally {
          set({ isLoading: false });
        }
      },

      refreshUser: async () => {
        try {
          const res = await authAPI.getMe();
          set({ user: res.data.user });
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'threadhub-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
