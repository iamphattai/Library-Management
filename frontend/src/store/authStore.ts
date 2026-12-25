import axios from 'axios';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api, registerAuthHandlers } from '@/services/api';
import type { ApiSuccessResponse, AuthUser } from '@/types';

const AUTH_STORAGE_KEY = 'bookhub-auth-storage';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isCheckingSession: boolean;

  setAuth: (token: string, user: AuthUser) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
  setHydrated: (hydrated: boolean) => void;
  syncSession: () => Promise<boolean>;
}

let activeSyncPromise: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isHydrated: false,
      isCheckingSession: false,

      setAuth: (token, user) => {
        set({
          token,
          user,
          isAuthenticated: true,
          isCheckingSession: false,
        });
      },

      setUser: (user) => {
        set((state) => ({
          user,
          isAuthenticated: Boolean(state.token),
        }));
      },

      logout: () => {
        activeSyncPromise = null;
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isCheckingSession: false,
        });
      },

      setHydrated: (hydrated) => {
        set({ isHydrated: hydrated });
      },

      syncSession: async () => {
        const { token, logout } = get();
        if (!token) {
          set({ isAuthenticated: false, user: null, isCheckingSession: false });
          return false;
        }

        if (activeSyncPromise) {
          return activeSyncPromise;
        }

        set({ isCheckingSession: true });

        activeSyncPromise = (async () => {
          try {
            const response = await api.get<ApiSuccessResponse<AuthUser>>('/auth/me');
            const freshUser = response.data?.data;

            if (response.data?.success && freshUser) {
              set({
                user: freshUser,
                isAuthenticated: true,
                isCheckingSession: false,
              });
              return true;
            }

            logout();
            return false;
          } catch (error) {
            if (axios.isAxiosError(error)) {
              const status = error.response?.status;
              // Đăng xuất ngay khi token hết hạn/không hợp lệ hoặc tài khoản vừa bị khóa
              if (status === 401 || status === 403 || status === 404) {
                logout();
                return false;
              }
            }

            // Lỗi mạng tạm thời: giữ phiên hiện có để không đăng xuất oan
            set({ isCheckingSession: false });
            return Boolean(get().token && get().user);
          } finally {
            activeSyncPromise = null;
          }
        })();

        return activeSyncPromise;
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          queueMicrotask(() => {
            useAuthStore.setState({
              token: null,
              user: null,
              isAuthenticated: false,
              isHydrated: true,
            });
          });
          return;
        }

        if (state) {
          if (!state.token || !state.user) {
            state.logout();
          }
          state.setHydrated(true);
        } else {
          queueMicrotask(() => {
            useAuthStore.setState({ isHydrated: true });
          });
        }
      },
    },
  ),
);

// Đảm bảo isHydrated luôn được bật đúng sau khi Zustand persist khởi tạo xong
if (useAuthStore.persist.hasHydrated()) {
  const { token, user } = useAuthStore.getState();
  useAuthStore.setState({
    token: token && user ? token : null,
    user: token && user ? user : null,
    isAuthenticated: Boolean(token && user),
    isHydrated: true,
  });
} else {
  useAuthStore.persist.onFinishHydration((state) => {
    useAuthStore.setState({
      token: state.token && state.user ? state.token : null,
      user: state.token && state.user ? state.user : null,
      isAuthenticated: Boolean(state.token && state.user),
      isHydrated: true,
    });
  });
}

registerAuthHandlers({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => {
    useAuthStore.getState().logout();
  },
});
