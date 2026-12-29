// ============================================================
// BookHub — Form Validation Helpers (SCRUM-83)
// ============================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Kiểm tra định dạng email cơ bản.
 */
export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') {
    return false;
  }
  return EMAIL_REGEX.test(trimmed);
}

/**
 * Kiểm tra ô đăng nhập: chấp nhận Mã nhân viên hoặc Email hợp lệ.
 */
export function validateLoginIdentifier(value: string): string | null {
  const trimmed = value.trim();

  if (trimmed === '') {
    return 'Vui lòng nhập mã nhân viên hoặc email.';
  }

  if (/\s/.test(trimmed)) {
    return 'Mã nhân viên hoặc email không được chứa khoảng trắng.';
  }

  if (trimmed.includes('@') && !isValidEmail(trimmed)) {
    return 'Định dạng email không hợp lệ.';
  }

  return null;
}

/**
 * Kiểm tra mật khẩu đầu vào khi đăng nhập.
 */
export function validateLoginPassword(value: string): string | null {
  if (value.length === 0) {
    return 'Vui lòng nhập mật khẩu.';
  }

  return null;
}

// ============================================================
// Đổi mật khẩu (SCRUM-85)
// ============================================================

export const PASSWORD_MIN_LENGTH = 6;
export const OTP_LENGTH = 6;

const OTP_REGEX = /^\d{6}$/;

/**
 * Kiểm tra địa chỉ email bắt buộc (dùng cho Quên mật khẩu Email OTP — SCRUM-84).
 */
export function validateEmail(value: string): string | null {
  const trimmed = value.trim();

  if (trimmed === '') {
    return 'Vui lòng nhập địa chỉ email.';
  }

  if (!isValidEmail(trimmed)) {
    return 'Định dạng email không hợp lệ.';
  }

  return null;
}

/**
 * Kiểm tra mã xác nhận OTP gồm đúng 6 chữ số (SCRUM-84).
 */
export function validateOtpCode(value: string): string | null {
  const trimmed = value.trim();

  if (trimmed === '') {
    return 'Vui lòng nhập mã OTP.';
  }

  if (!OTP_REGEX.test(trimmed)) {
    return `Mã OTP phải gồm đúng ${OTP_LENGTH} chữ số.`;
  }

  return null;
}

/**
 * Kiểm tra ô Mật khẩu hiện tại.
 */
export function validateCurrentPassword(value: string): string | null {
  if (value.length === 0) {
    return 'Vui lòng nhập mật khẩu hiện tại.';
  }

  return null;
}

/**
 * Kiểm tra ô Mật khẩu mới: bắt buộc, tối thiểu 6 ký tự và khác mật khẩu hiện tại (nếu có).
 */
export function validateNewPassword(value: string, currentPassword = ''): string | null {
  if (value.length === 0) {
    return 'Vui lòng nhập mật khẩu mới.';
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Mật khẩu mới phải có tối thiểu ${PASSWORD_MIN_LENGTH} ký tự.`;
  }

  if (currentPassword !== '' && value === currentPassword) {
    return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  }

  return null;
}

/**
 * Kiểm tra ô Xác nhận mật khẩu mới: bắt buộc và phải khớp mật khẩu mới.
 */
export function validateConfirmPassword(value: string, newPassword: string): string | null {
  if (value.length === 0) {
    return 'Vui lòng xác nhận mật khẩu mới.';
  }

  if (value !== newPassword) {
    return 'Xác nhận mật khẩu mới không khớp.';
  }

  return null;
}

// TODO (SCRUM-107): Bổ sung helper validate SĐT Việt Nam
