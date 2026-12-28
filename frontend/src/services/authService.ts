import { api } from '@/services/api';
import type {
  ApiSuccessResponse,
  ChangePasswordRequest,
  LoginRequest,
  LoginResponseData,
} from '@/types';

/**
 * Gọi API đăng nhập bằng Mã nhân viên hoặc Email (POST /auth/login).
 */
export async function login(payload: LoginRequest): Promise<ApiSuccessResponse<LoginResponseData>> {
  const response = await api.post<ApiSuccessResponse<LoginResponseData>>('/auth/login', payload);
  return response.data;
}

/**
 * Đổi mật khẩu cho người dùng đang đăng nhập (PATCH /auth/change-password).
 * Yêu cầu JWT Bearer (Axios interceptor tự gắn) và xác minh mật khẩu hiện tại.
 */
export async function changePassword(
  payload: ChangePasswordRequest,
): Promise<ApiSuccessResponse<null>> {
  const response = await api.patch<ApiSuccessResponse<null>>('/auth/change-password', payload);
  return response.data;
}

export const authService = {
  login,
  changePassword,
};

export default authService;

// TODO (SCRUM-84): Bổ sung API client cho Quên mật khẩu Email OTP
