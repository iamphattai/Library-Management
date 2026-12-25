import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorResponse } from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

// Các endpoint xác thực không kích hoạt auto-logout khi nhận HTTP 401
const AUTH_EXEMPT_PATHS = ['/auth/login', '/auth/forgot-password', '/auth/reset-password'];

interface AuthHandlers {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

let authHandlers: AuthHandlers = {
  getToken: () => null,
  onUnauthorized: () => {},
};

let isHandlingUnauthorized = false;

/**
 * Đăng ký callback đọc token và xử lý 401 từ authStore để tránh circular import.
 */
export function registerAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers;
}

function isAuthExemptRequest(url?: string): boolean {
  if (!url) return false;
  return AUTH_EXEMPT_PATHS.some((path) => url.includes(path));
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authHandlers.getToken();
    const headers = AxiosHeaders.from(config.headers);

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // Để trình duyệt tự sinh boundary khi upload multipart FormData
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      headers.delete('Content-Type');
    }

    config.headers = headers;
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url;

    if (status === 401 && !isAuthExemptRequest(requestUrl)) {
      const hadToken = Boolean(authHandlers.getToken());

      if (hadToken && !isHandlingUnauthorized) {
        isHandlingUnauthorized = true;
        try {
          authHandlers.onUnauthorized();
        } finally {
          window.setTimeout(() => {
            isHandlingUnauthorized = false;
          }, 0);
        }
      }
    }

    return Promise.reject(error);
  },
);

/**
 * Trích xuất thông báo lỗi tiếng Việt an toàn từ response Backend.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.',
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === 'string' && message.trim() !== '') {
      return message;
    }

    if (error.code === 'ECONNABORTED') {
      return 'Yêu cầu quá thời gian chờ. Vui lòng thử lại.';
    }

    if (!error.response) {
      return 'Không thể kết nối đến máy chủ API.';
    }
  }

  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }

  return fallback;
}

/**
 * Trích xuất lỗi chi tiết theo từng trường form (HTTP 422).
 */
export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const errors = error.response?.data?.errors;
    if (errors && typeof errors === 'object') {
      return errors;
    }
  }
  return {};
}

export default api;
