import { api } from '@/services/api';
import type {
  ApiSuccessResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponseData,
  LoginRequest,
  LoginResponseData,
  ResetPasswordRequest,
} from '@/types';

/**
 * Gọi API đăng nhập bằng Mã nhân viên hoặc Email (POST /auth/login).
 */
export async function login(payload: LoginRequest): Promise<ApiSuccessResponse<LoginResponseData>> {
  const response = await api.post<ApiSuccessResponse<LoginResponseData>>('/auth/login', payload);
  return response.data;
}

/**
 * Yêu cầu gửi mã OTP 6 số về Email để khôi phục mật khẩu (POST /auth/forgot-password).
 */
export async function forgotPassword(
  payload: ForgotPasswordRequest,
): Promise<ApiSuccessResponse<ForgotPasswordResponseData>> {
  const response = await api.post<ApiSuccessResponse<ForgotPasswordResponseData>>(
    '/auth/forgot-password',
    payload,
  );
  return response.data;
}

/**
 * Xác minh mã OTP 6 số và đặt lại mật khẩu mới (POST /auth/reset-password).
 */
export async function resetPassword(
  payload: ResetPasswordRequest,
): Promise<ApiSuccessResponse<null>> {
  const response = await api.post<ApiSuccessResponse<null>>('/auth/reset-password', payload);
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
  forgotPassword,
  resetPassword,
  changePassword,
};

export default authService;
