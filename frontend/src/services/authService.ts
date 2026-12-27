import { api } from '@/services/api';
import type { ApiSuccessResponse, LoginRequest, LoginResponseData } from '@/types';

/**
 * Gọi API đăng nhập bằng Mã nhân viên hoặc Email (POST /auth/login).
 */
export async function login(payload: LoginRequest): Promise<ApiSuccessResponse<LoginResponseData>> {
  const response = await api.post<ApiSuccessResponse<LoginResponseData>>('/auth/login', payload);
  return response.data;
}

export const authService = {
  login,
};

export default authService;

// TODO (SCRUM-84, SCRUM-85): Bổ sung API client cho Quên mật khẩu Email OTP & Đổi mật khẩu
