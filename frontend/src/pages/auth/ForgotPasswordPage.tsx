import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors } from '@/services/api';
import { authService } from '@/services/authService';
import { cn } from '@/utils/cn';
import {
  OTP_LENGTH,
  validateConfirmPassword,
  validateEmail,
  validateNewPassword,
  validateOtpCode,
} from '@/utils/validators';

const RESEND_COOLDOWN_SECONDS = 60;

interface ResetFieldErrors {
  otp?: string;
  newPassword?: string;
  confirmPassword?: string;
}

interface OtpDeliveryInfo {
  email: string;
  message: string;
  expiresInMinutes: number;
}

interface PasswordInputFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete: string;
  visible: boolean;
  disabled: boolean;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onToggleVisible: () => void;
}

function PasswordInputField({
  id,
  name,
  label,
  value,
  placeholder,
  autoComplete,
  visible,
  disabled,
  error,
  onChange,
  onBlur,
  onToggleVisible,
}: PasswordInputFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-[#525252]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-10 w-full rounded-lg border bg-white py-2 pr-10 pl-3.5 text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626]'
              : 'border-[#E5E7EB] focus:border-[#171717]',
          )}
        />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onToggleVisible}
          disabled={disabled}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-[#737373] transition-colors hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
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
 * Màn hình Khôi phục mật khẩu 2 bước qua Email OTP (Figma Frame 02 — SCRUM-84).
 * - Bước 1 (cột trái): Chỉ giữ trường Email + nút Gửi mã OTP (POST /auth/forgot-password).
 * - Bước 2 (cột phải): Mã xác nhận OTP (6 số), Mật khẩu mới và Xác nhận mật khẩu mới (POST /auth/reset-password).
 */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const baseId = useId();
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Trạng thái Bước 1: Xác minh tài khoản & gửi OTP
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [isRateLimitError, setIsRateLimitError] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpDelivery, setOtpDelivery] = useState<OtpDeliveryInfo | null>(null);
  const [cooldownEmail, setCooldownEmail] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Trạng thái Bước 2: Đặt mật khẩu mới
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetErrors, setResetErrors] = useState<ResetFieldErrors>({});
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  // Đếm ngược thời gian chờ gửi lại OTP (60 giây gắn theo email vừa gửi)
  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          setCooldownEmail(null);
          setIsRateLimitError((wasRateLimited) => {
            if (wasRateLimited) {
              setStep1Error(null);
            }
            return false;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const trimmedEmail = email.trim();
  const isOtpReadyForCurrentEmail =
    otpDelivery !== null && otpDelivery.email.toLowerCase() === trimmedEmail.toLowerCase();
  const isCooldownActiveForCurrentEmail =
    resendCooldown > 0 &&
    cooldownEmail !== null &&
    cooldownEmail.toLowerCase() === trimmedEmail.toLowerCase();

  const handleSendOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStep1Error(null);
    setIsRateLimitError(false);

    const validationError = validateEmail(email);
    if (validationError) {
      setEmailError(validationError);
      return;
    }

    if (isSendingOtp || isCooldownActiveForCurrentEmail) {
      return;
    }

    setEmailError(undefined);
    setIsSendingOtp(true);

    try {
      const response = await authService.forgotPassword({ email: trimmedEmail });

      if (!response.success) {
        setStep1Error('Không thể gửi mã xác nhận OTP. Vui lòng thử lại.');
        return;
      }

      const expiresInMinutes = response.data?.expiresInMinutes ?? 10;
      const successMessage =
        response.message ||
        'Nếu email tồn tại trong hệ thống, mã xác nhận OTP đã được gửi. Vui lòng kiểm tra hộp thư của bạn.';

      setOtpDelivery({
        email: trimmedEmail,
        message: successMessage,
        expiresInMinutes,
      });
      setCooldownEmail(trimmedEmail);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setStep2Error(null);
      setResetErrors((prev) => ({ ...prev, otp: undefined }));

      toast.success('Đã gửi yêu cầu cấp mã OTP. Vui lòng kiểm tra email của bạn.');
      window.setTimeout(() => {
        otpInputRef.current?.focus();
      }, 50);
    } catch (error: unknown) {
      const apiFieldErrors = getApiFieldErrors(error);
      if (apiFieldErrors.email) {
        setEmailError(apiFieldErrors.email);
      }

      const errorMessage = getApiErrorMessage(
        error,
        'Không thể gửi mã OTP lúc này. Vui lòng thử lại sau.',
      );

      if (axios.isAxiosError(error) && error.response?.status === 429) {
        const sameEmail =
          cooldownEmail !== null && cooldownEmail.toLowerCase() === trimmedEmail.toLowerCase();
        setCooldownEmail(trimmedEmail);
        setIsRateLimitError(true);
        setResendCooldown((prev) => (sameEmail && prev > 0 ? prev : RESEND_COOLDOWN_SECONDS));
      }

      if (!apiFieldErrors.email) {
        setStep1Error(errorMessage);
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const validateStep2 = (): boolean => {
    const emailValidation = validateEmail(email);
    if (emailValidation) {
      setEmailError(emailValidation);
      setStep2Error('Vui lòng nhập email hợp lệ ở Bước 1 trước khi đặt lại mật khẩu.');
      return false;
    }

    const nextErrors: ResetFieldErrors = {};

    const otpError = validateOtpCode(otp);
    if (otpError) {
      nextErrors.otp = otpError;
    }

    const newPasswordError = validateNewPassword(newPassword);
    if (newPasswordError) {
      nextErrors.newPassword = newPasswordError;
    }

    const confirmPasswordError = validateConfirmPassword(confirmPassword, newPassword);
    if (confirmPasswordError) {
      nextErrors.confirmPassword = confirmPasswordError;
    }

    setResetErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStep2Error(null);

    if (isResetting || !validateStep2()) {
      return;
    }

    setIsResetting(true);

    try {
      const response = await authService.resetPassword({
        email: trimmedEmail,
        otp: otp.trim(),
        newPassword,
        confirmPassword,
      });

      if (!response.success) {
        setStep2Error('Không thể đặt lại mật khẩu. Vui lòng thử lại.');
        return;
      }

      toast.success(
        response.message || 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.',
      );
      navigate('/login', { replace: true });
    } catch (error: unknown) {
      const apiFieldErrors = getApiFieldErrors(error);
      const nextErrors: ResetFieldErrors = {};

      if (apiFieldErrors.email) {
        setEmailError(apiFieldErrors.email);
      }
      if (apiFieldErrors.otp) {
        nextErrors.otp = apiFieldErrors.otp;
      }
      if (apiFieldErrors.newPassword) {
        nextErrors.newPassword = apiFieldErrors.newPassword;
      }
      if (apiFieldErrors.confirmPassword) {
        nextErrors.confirmPassword = apiFieldErrors.confirmPassword;
      }

      const errorMessage = getApiErrorMessage(
        error,
        'Đặt lại mật khẩu thất bại. Vui lòng kiểm tra lại mã OTP và thử lại.',
      );

      const isInvalidOtpError = axios.isAxiosError(error) && error.response?.status === 400;
      if (isInvalidOtpError && !nextErrors.otp) {
        nextErrors.otp = errorMessage;
      }

      if (nextErrors.otp || nextErrors.newPassword || nextErrors.confirmPassword) {
        setResetErrors(nextErrors);
      }

      if (!isInvalidOtpError && Object.keys(apiFieldErrors).length === 0) {
        setStep2Error(errorMessage);
      }
    } finally {
      setIsResetting(false);
    }
  };

  const emailFieldId = `${baseId}-email`;
  const otpFieldId = `${baseId}-otp`;
  const newPasswordFieldId = `${baseId}-new-password`;
  const confirmPasswordFieldId = `${baseId}-confirm-password`;

  return (
    <section
      aria-labelledby="forgot-password-heading"
      className="animate-slide-up w-full max-w-[820px] rounded-2xl border border-[#E5E7EB] bg-white px-5 pt-6 pb-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:px-8 sm:pt-[26px] sm:pb-7"
    >
      {/* Header tối bo góc chuẩn Material Dashboard (Figma Frame 02) */}
      <div className="rounded-[10px] bg-[#262626] px-5 py-[18px] text-center">
        <h1
          id="forgot-password-heading"
          className="text-[20px] font-bold tracking-tight text-white"
        >
          Khôi phục mật khẩu
        </h1>
        <p className="mt-1 text-xs text-[#CCCCCC]">
          Xác thực qua mã OTP gửi tới email đã đăng ký
        </p>
      </div>

      {/* Bố cục 2 cột: Bước 1 ôm gọn nội dung, Bước 2 đặt mật khẩu mới */}
      <div className="mt-[18px] grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
        {/* Cột trái — Bước 1: Xác minh tài khoản */}
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F5] px-5 py-[18px]">
          <span className="inline-flex w-fit rounded-[6px] bg-[#262626] px-2.5 py-1 text-[11px] font-semibold text-white">
            Bước 1: Xác minh tài khoản
          </span>

          <form onSubmit={handleSendOtp} noValidate className="mt-3.5 space-y-3.5">
            {step1Error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{step1Error}</span>
              </div>
            )}

            {isOtpReadyForCurrentEmail && otpDelivery && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-[#047857]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{otpDelivery.message}</span>
              </div>
            )}

            <div>
              <label
                htmlFor={emailFieldId}
                className="mb-1.5 block text-xs font-medium text-[#525252]"
              >
                Email
              </label>
              <input
                id={emailFieldId}
                name="email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                disabled={isSendingOtp || isResetting}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError) {
                    setEmailError(undefined);
                  }
                  if (step1Error) {
                    setStep1Error(null);
                  }
                  if (isRateLimitError) {
                    setIsRateLimitError(false);
                  }
                  if (step2Error) {
                    setStep2Error(null);
                  }
                }}
                onBlur={() => {
                  if (email.trim() !== '') {
                    setEmailError(validateEmail(email) ?? undefined);
                  }
                }}
                placeholder="anh.lm@bookhub.vn"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? `${emailFieldId}-error` : undefined}
                className={cn(
                  'h-10 w-full rounded-lg border bg-white px-3.5 text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
                  emailError
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#E5E7EB] focus:border-[#171717]',
                )}
              />
              {emailError && (
                <p id={`${emailFieldId}-error`} role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                  {emailError}
                </p>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-[#737373]">
              Mã OTP 6 chữ số có hiệu lực trong {otpDelivery?.expiresInMinutes ?? 10} phút.
            </p>

            <button
              type="submit"
              disabled={isSendingOtp || isResetting || isCooldownActiveForCurrentEmail}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#262626] px-4 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSendingOtp ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang gửi...</span>
                </>
              ) : isCooldownActiveForCurrentEmail ? (
                <span>Gửi lại mã OTP ({resendCooldown}s)</span>
              ) : isOtpReadyForCurrentEmail ? (
                'GỬI LẠI MÃ OTP'
              ) : (
                'GỬI MÃ OTP'
              )}
            </button>
          </form>
        </div>

        {/* Cột phải — Bước 2: Đặt mật khẩu mới */}
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F5] px-5 py-[18px]">
          <span className="inline-flex w-fit rounded-[6px] bg-[#E8F5E9] px-2.5 py-1 text-[11px] font-semibold text-[#2E7D32]">
            Bước 2: Đặt mật khẩu mới
          </span>

          <form onSubmit={handleResetPassword} noValidate className="mt-3 space-y-3">
            {step2Error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{step2Error}</span>
              </div>
            )}

            {/* Ô nhập mã OTP 6 số */}
            <div>
              <label
                htmlFor={otpFieldId}
                className="mb-1.5 block text-xs font-medium text-[#525252]"
              >
                Mã xác nhận OTP (6 số)
              </label>
              <input
                ref={otpInputRef}
                id={otpFieldId}
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={OTP_LENGTH}
                value={otp}
                disabled={isResetting}
                onChange={(event) => {
                  const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH);
                  setOtp(digitsOnly);
                  if (resetErrors.otp) {
                    setResetErrors((prev) => ({ ...prev, otp: undefined }));
                  }
                  if (step2Error) {
                    setStep2Error(null);
                  }
                }}
                onBlur={() => {
                  if (otp.trim() !== '') {
                    setResetErrors((prev) => ({
                      ...prev,
                      otp: validateOtpCode(otp) ?? undefined,
                    }));
                  }
                }}
                placeholder="4 8 2 9 1 5"
                aria-invalid={Boolean(resetErrors.otp)}
                aria-describedby={resetErrors.otp ? `${otpFieldId}-error` : undefined}
                className={cn(
                  'h-10 w-full rounded-lg border bg-white px-3.5 font-mono text-sm tracking-[0.28em] text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
                  resetErrors.otp
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#E5E7EB] focus:border-[#171717]',
                )}
              />
              {resetErrors.otp && (
                <p id={`${otpFieldId}-error`} role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                  {resetErrors.otp}
                </p>
              )}
            </div>

            {/* Ô nhập Mật khẩu mới */}
            <PasswordInputField
              id={newPasswordFieldId}
              name="newPassword"
              label="Mật khẩu mới"
              value={newPassword}
              placeholder="••••••••"
              autoComplete="new-password"
              visible={showNewPassword}
              disabled={isResetting}
              error={resetErrors.newPassword}
              onChange={(value) => {
                setNewPassword(value);
                setResetErrors((prev) => ({
                  ...prev,
                  newPassword: undefined,
                  confirmPassword:
                    prev.confirmPassword && confirmPassword === value
                      ? undefined
                      : prev.confirmPassword,
                }));
                if (step2Error) {
                  setStep2Error(null);
                }
              }}
              onBlur={() => {
                if (newPassword !== '') {
                  setResetErrors((prev) => ({
                    ...prev,
                    newPassword: validateNewPassword(newPassword) ?? undefined,
                  }));
                }
              }}
              onToggleVisible={() => setShowNewPassword((prev) => !prev)}
            />

            {/* Ô nhập Xác nhận mật khẩu mới */}
            <PasswordInputField
              id={confirmPasswordFieldId}
              name="confirmPassword"
              label="Xác nhận mật khẩu mới"
              value={confirmPassword}
              placeholder="••••••••"
              autoComplete="new-password"
              visible={showConfirmPassword}
              disabled={isResetting}
              error={resetErrors.confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                if (resetErrors.confirmPassword) {
                  setResetErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
                if (step2Error) {
                  setStep2Error(null);
                }
              }}
              onBlur={() => {
                if (confirmPassword !== '') {
                  setResetErrors((prev) => ({
                    ...prev,
                    confirmPassword:
                      validateConfirmPassword(confirmPassword, newPassword) ?? undefined,
                  }));
                }
              }}
              onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
            />

            <button
              type="submit"
              disabled={isResetting || isSendingOtp}
              className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2E7D32] px-4 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#1B5E20] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang cập nhật...</span>
                </>
              ) : (
                'ĐẶT LẠI MẬT KHẨU'
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Liên kết quay lại màn hình Đăng nhập (không đường kẻ phân cách) */}
      <div className="mt-[18px] flex items-center justify-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#262626] transition-colors hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại Đăng nhập</span>
        </Link>
      </div>
    </section>
  );
}

export default ForgotPasswordPage;
