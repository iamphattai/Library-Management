import { api } from '@/services/api';
import type { ApiSuccessResponse, DashboardSummary } from '@/types';

export interface DashboardSummaryQuery {
  year?: number;
  topLimit?: number;
}

export const dashboardService = {
  /**
   * GET /dashboard/summary
   * Lấy dữ liệu tổng hợp Trang chủ: 4 KPI, 3 chuỗi biểu đồ đường và Top đầu sách mượn nhiều nhất.
   */
  async getSummary(
    params: DashboardSummaryQuery = {},
    signal?: AbortSignal,
  ): Promise<ApiSuccessResponse<DashboardSummary>> {
    const query: Record<string, number> = {};
    if (params.year !== undefined) {
      query.year = params.year;
    }
    if (params.topLimit !== undefined) {
      query.topLimit = params.topLimit;
    }

    const response = await api.get<ApiSuccessResponse<DashboardSummary>>('/dashboard/summary', {
      params: query,
      signal,
    });
    return response.data;
  },
};

export default dashboardService;
