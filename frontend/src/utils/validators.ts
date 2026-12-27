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

// TODO (SCRUM-84, SCRUM-85, SCRUM-107): Bổ sung helper validate mật khẩu mới, xác nhận mật khẩu, OTP & SĐT Việt Nam
