import axios from 'axios';
import type {
  ApiSuccessResponse,
  PublicBookDetail,
  PublicBookSort,
  PublicBookStatusFilter,
  PublicBooksResponse,
  PublicCategory,
} from '@/types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

// Client công khai độc lập: không đính kèm JWT và không kích hoạt auto-logout 401
const publicApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export interface PublicBooksQueryParams {
  search?: string;
  MaTheLoai?: string;
  status?: PublicBookStatusFilter;
  sort?: PublicBookSort;
  page?: number;
  limit?: number;
}

/**
 * Chuẩn hóa đường dẫn ảnh tĩnh từ Backend (/uploads/...) thành URL đầy đủ.
 */
export function resolvePublicAssetUrl(path?: string | null): string | null {
  if (!path || path.trim() === '') return null;
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${API_BASE_URL}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

export const publicService = {
  async getCategories(signal?: AbortSignal): Promise<ApiSuccessResponse<PublicCategory[]>> {
    const response = await publicApi.get<ApiSuccessResponse<PublicCategory[]>>(
      '/public/categories',
      { signal },
    );
    return response.data;
  },

  async getBooks(
    params: PublicBooksQueryParams = {},
    signal?: AbortSignal,
  ): Promise<PublicBooksResponse> {
    const query: Record<string, string | number> = {};

    if (params.search && params.search.trim() !== '') {
      query.search = params.search.trim();
    }
    if (params.MaTheLoai && params.MaTheLoai.trim() !== '') {
      query.MaTheLoai = params.MaTheLoai.trim();
    }
    if (params.status && params.status !== 'all') {
      query.status = params.status;
    }
    if (params.sort) {
      query.sort = params.sort;
    }
    if (params.page && params.page >= 1) {
      query.page = params.page;
    }
    if (params.limit && params.limit >= 1) {
      query.limit = params.limit;
    }

    const response = await publicApi.get<PublicBooksResponse>('/public/books', {
      params: query,
      signal,
    });
    return response.data;
  },

  async getBookDetail(
    maDauSach: string,
    signal?: AbortSignal,
  ): Promise<ApiSuccessResponse<PublicBookDetail>> {
    const encodedId = encodeURIComponent(maDauSach.trim());
    const response = await publicApi.get<ApiSuccessResponse<PublicBookDetail>>(
      `/public/books/${encodedId}`,
      { signal },
    );
    return response.data;
  },
};

export default publicService;
