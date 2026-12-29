import { useEffect, useId, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AlertCircle, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors } from '@/services/api';
import { authService } from '@/services/authService';
import { cn } from '@/utils/cn';
import {
  validateConfirmPassword,
  validateCurrentPassword,
  validateNewPassword,
} from '@/utils/validators';

export interface ChangePasswordModalProps {
  /** Điều khiển việc hiển thị modal */
  open: boolean;
  /** Gọi khi người dùng đóng modal (nút X, ESC hoặc click backdrop) */
  onClose: () => void;
  /** Gọi sau khi đổi mật khẩu thành công */
  onSuccess?: () => void;
}

interface ChangePasswordFieldErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

type ChangePasswordFieldName = keyof ChangePasswordFieldErrors;

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  visible: boolean;
  onToggleVisible: () => void;
  autoComplete: string;
  error?: string;
  disabled: boolean;
  autoFocus?: boolean;
}

/**
 * Ô nhập mật khẩu nội bộ của modal: label + input + nút ẩn/hiện Eye/EyeOff + dòng lỗi.
 * Khai báo private trong file để không trùng với PasswordInput dùng chung (SCRUM-91).
 */
function PasswordField({
  id,
  label,
  value,
  onChange,
  onBlur,
  visible,
  onToggleVisible,
  autoComplete,
  error,
  disabled,
  autoFocus = false,
}: PasswordFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#737373]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-10 w-full rounded-lg border bg-white py-2 pr-10 pl-3.5 text-sm text-[#262626] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-[#ECEDF0] focus:border-[#262626]',
          )}
        />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onToggleVisible}
          disabled={disabled}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-[#848484] transition-colors hover:text-[#262626] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Modal Đổi mật khẩu (Figma Frame 20b — SCRUM-85) dùng chung cho Admin và Nhân viên.
 * Bố cục: header tối #262626 tràn viền (tiêu đề căn trái) — body trắng 3 ô ẩn/hiện —
 * footer #F5F5F5 tràn viền với 2 nút căn phải. Gọi PATCH /auth/change-password.
 */
export function ChangePasswordModal({ open, onClose, onSuccess }: ChangePasswordModalProps) {
  const baseId = useId();
  const fieldId = (name: ChangePasswordFieldName) => `${baseId}-${name}`;
  const titleId = `${baseId}-title`;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<ChangePasswordFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setFieldErrors({});
    setFormError(null);
  };

  // Mỗi lần mở modal: form luôn bắt đầu ở trạng thái sạch
  useEffect(() => {
    if (!open) return;
    resetForm();
  }, [open]);

  // Khóa cuộn nền khi modal đang mở
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Đóng modal bằng phím ESC (trừ khi đang gửi yêu cầu)
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) {
    return null;
  }

  const clearFieldError = (field: ChangePasswordFieldName) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      return { ...prev, [field]: undefined };
    });
    if (formError) {
      setFormError(null);
    }
  };

  const validateField = (field: ChangePasswordFieldName, value: string): string | null => {
    if (field === 'currentPassword') {
      return validateCurrentPassword(value);
    }
    if (field === 'newPassword') {
      return validateNewPassword(value, currentPassword);
    }
    return validateConfirmPassword(value, newPassword);
  };

  const handleBlur = (field: ChangePasswordFieldName, value: string) => {
    if (value.length === 0) return;

    const error = validateField(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: error ?? undefined }));
  };

  const validateForm = (): boolean => {
    const nextErrors: ChangePasswordFieldErrors = {};

    const currentError = validateCurrentPassword(currentPassword);
    if (currentError) nextErrors.currentPassword = currentError;

    const newError = validateNewPassword(newPassword, currentPassword);
    if (newError) nextErrors.newPassword = newError;

    const confirmError = validateConfirmPassword(confirmPassword, newPassword);
    if (confirmError) nextErrors.confirmPassword = confirmError;

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const isWrongCurrentPasswordError = (error: unknown): boolean =>
    axios.isAxiosError(error) && error.response?.status === 400;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (isSubmitting || !validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await authService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      toast.success(response.message || 'Đổi mật khẩu thành công.');
      resetForm();
      onSuccess?.();
      onClose();
    } catch (error: unknown) {
      const apiFieldErrors = getApiFieldErrors(error);
      const nextErrors: ChangePasswordFieldErrors = {};

      if (apiFieldErrors.currentPassword) nextErrors.currentPassword = apiFieldErrors.currentPassword;
      if (apiFieldErrors.newPassword) nextErrors.newPassword = apiFieldErrors.newPassword;
      if (apiFieldErrors.confirmPassword) nextErrors.confirmPassword = apiFieldErrors.confirmPassword;

      const errorMessage = getApiErrorMessage(
        error,
        'Đổi mật khẩu thất bại. Vui lòng thử lại sau.',
      );
      const isWrongCurrent = isWrongCurrentPasswordError(error);

      if (isWrongCurrent) {
        // Backend trả HTTP 400 khi sai mật khẩu hiện tại → báo lỗi ngay tại ô tương ứng
        nextErrors.currentPassword = errorMessage;
      }

      if (nextErrors.currentPassword || nextErrors.newPassword || nextErrors.confirmPassword) {
        setFieldErrors(nextErrors);
      }

      // Lỗi sai mật khẩu cũ đã hiển thị rõ dưới ô nhập; các lỗi khác hiển thị banner đầu form
      if (!isWrongCurrent && Object.keys(apiFieldErrors).length === 0) {
        setFormError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-slide-up relative my-auto w-full max-w-[480px] overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black/5"
      >
        {/* Header tối tràn viền, tiêu đề căn trái (Figma Frame 20b) */}
        <div className="relative bg-[#262626] px-6 py-4 pr-14">
          <h2 id={titleId} className="text-base font-bold tracking-tight text-white">
            Đổi mật khẩu
          </h2>
          <p className="mt-1 text-xs text-[#A3A3A3]">Bảo mật tài khoản cá nhân</p>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Đóng modal đổi mật khẩu"
            className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Biểu mẫu: body trắng + footer xám tràn viền */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4 px-6 py-5">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <PasswordField
              id={fieldId('currentPassword')}
              label="Mật khẩu hiện tại"
              value={currentPassword}
              onChange={(value) => {
                setCurrentPassword(value);
                clearFieldError('currentPassword');
                if (
                  fieldErrors.newPassword &&
                  newPassword !== '' &&
                  validateNewPassword(newPassword, value) === null
                ) {
                  clearFieldError('newPassword');
                }
              }}
              onBlur={() => handleBlur('currentPassword', currentPassword)}
              visible={showCurrent}
              onToggleVisible={() => setShowCurrent((prev) => !prev)}
              autoComplete="current-password"
              error={fieldErrors.currentPassword}
              disabled={isSubmitting}
              autoFocus
            />

            <PasswordField
              id={fieldId('newPassword')}
              label="Mật khẩu mới"
              value={newPassword}
              onChange={(value) => {
                setNewPassword(value);
                clearFieldError('newPassword');
                if (fieldErrors.confirmPassword && confirmPassword === value) {
                  clearFieldError('confirmPassword');
                }
              }}
              onBlur={() => handleBlur('newPassword', newPassword)}
              visible={showNew}
              onToggleVisible={() => setShowNew((prev) => !prev)}
              autoComplete="new-password"
              error={fieldErrors.newPassword}
              disabled={isSubmitting}
            />

            <PasswordField
              id={fieldId('confirmPassword')}
              label="Xác nhận mật khẩu mới"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                clearFieldError('confirmPassword');
              }}
              onBlur={() => handleBlur('confirmPassword', confirmPassword)}
              visible={showConfirm}
              onToggleVisible={() => setShowConfirm((prev) => !prev)}
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
              disabled={isSubmitting}
            />
          </div>

          {/* Footer nền xám nhạt tràn viền, 2 nút căn phải */}
          <div className="flex items-center justify-end gap-2.5 bg-[#F5F5F5] px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-5 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#262626] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                'Cập nhật mật khẩu'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

export default ChangePasswordModal;
