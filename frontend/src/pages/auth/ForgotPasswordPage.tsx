import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors } from '@/services/api';
import { authService } from '@/services/authService';
import { cn } from '@/utils/cn';
import {
  OTP_LENGTH,
  PASSWORD_MIN_LENGTH,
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
  devOtp?: string;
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
            'h-11 w-full rounded-lg border bg-white py-2 pr-11 pl-3.5 text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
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
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#737373] transition-colors hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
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
 * Màn hình Quên mật khẩu 2 bước qua Email OTP (Figma Frame 02 — SCRUM-84).
 * Bố cục 2 cột trên Desktop và xếp chồng gọn trên Mobile:
 * - Bước 1 (Cột trái): Chỉ giữ trường Email + nút Gửi mã OTP (POST /auth/forgot-password).
 * - Bước 2 (Cột phải): Nhập OTP 6 số, Mật khẩu mới và Xác nhận mật khẩu (POST /auth/reset-password).
 */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const baseId = useId();
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Trạng thái Bước 1: Xác minh Email & gửi OTP
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpDelivery, setOtpDelivery] = useState<OtpDeliveryInfo | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Trạng thái Bước 2: Xác minh OTP & đặt lại mật khẩu
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetErrors, setResetErrors] = useState<ResetFieldErrors>({});
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  // Đếm ngược thời gian chờ gửi lại OTP (60 giây khớp giới hạn backend)
  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const trimmedEmail = email.trim();
  const isOtpReadyForCurrentEmail =
    otpDelivery !== null && otpDelivery.email.toLowerCase() === trimmedEmail.toLowerCase();

  const handleSendOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStep1Error(null);

    const validationError = validateEmail(email);
    if (validationError) {
      setEmailError(validationError);
      return;
    }

    if (isSendingOtp || resendCooldown > 0) {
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
        devOtp: response.data?.devOtp,
      });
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
        setResendCooldown((prev) => (prev > 0 ? prev : RESEND_COOLDOWN_SECONDS));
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
      className="animate-slide-up w-full max-w-[920px] rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-md sm:p-7"
    >
      {/* Header tối bo góc chuẩn Material Dashboard đồng bộ Figma Frame 01 & 02 */}
      <div className="rounded-xl bg-[#212121] px-5 py-6 text-center shadow-xs sm:px-6">
        <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-white">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 id="forgot-password-heading" className="text-xl font-bold tracking-tight text-white">
          Quên mật khẩu
        </h1>
        <p className="mt-1.5 text-xs text-[#A3A3A3]">
          Khôi phục mật khẩu tài khoản BookHub qua 2 bước xác minh Email OTP
        </p>
      </div>

      {/* Bố cục 2 cột: Bước 1 (Xác minh Email) và Bước 2 (Đặt lại mật khẩu) */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {/* Cột 1 — Bước 1: Chỉ giữ trường Email + nút Gửi mã OTP */}
        <div
          className={cn(
            'flex flex-col rounded-xl border p-5 transition-colors',
            isOtpReadyForCurrentEmail
              ? 'border-emerald-200 bg-[#FAFAFA]'
              : 'border-[#E5E7EB] bg-[#FAFAFA]/60',
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                isOtpReadyForCurrentEmail
                  ? 'bg-[#43A047] text-white'
                  : 'bg-[#212121] text-white',
              )}
            >
              1
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Mail className="h-4 w-4 shrink-0 text-[#525252]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[#171717]">Bước 1: Xác minh Email</h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#737373]">
                Nhập email đã đăng ký tài khoản nhân viên để nhận mã xác nhận OTP gồm 6 chữ số.
              </p>
            </div>
          </div>

          <form onSubmit={handleSendOtp} noValidate className="mt-5 flex flex-1 flex-col gap-4">
            {step1Error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{step1Error}</span>
              </div>
            )}

            {isOtpReadyForCurrentEmail && otpDelivery && (
              <div
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed text-[#047857]"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p>{otpDelivery.message}</p>
                    <p className="mt-1 font-medium">
                      Mã OTP có hiệu lực trong {otpDelivery.expiresInMinutes} phút.
                    </p>
                    {otpDelivery.devOtp && (
                      <p className="mt-1.5 rounded bg-white/80 px-2 py-1 font-mono text-[11px] font-semibold text-[#171717]">
                        Mã OTP môi trường dev: {otpDelivery.devOtp}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor={emailFieldId}
                className="mb-1.5 block text-xs font-medium text-[#525252]"
              >
                Email tài khoản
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
                  if (step2Error) {
                    setStep2Error(null);
                  }
                }}
                onBlur={() => {
                  if (email.trim() !== '') {
                    setEmailError(validateEmail(email) ?? undefined);
                  }
                }}
                placeholder="example@bookhub.vn"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? `${emailFieldId}-error` : undefined}
                className={cn(
                  'h-11 w-full rounded-lg border bg-white px-3.5 font-mono text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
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

            <div className="mt-auto pt-1">
              <button
                type="submit"
                disabled={isSendingOtp || isResetting || resendCooldown > 0}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#212121] px-4 text-xs font-semibold tracking-wider text-white uppercase shadow-xs transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang gửi mã OTP...</span>
                  </>
                ) : resendCooldown > 0 ? (
                  <span>Gửi lại mã OTP ({resendCooldown}s)</span>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isOtpReadyForCurrentEmail ? 'Gửi lại mã OTP' : 'Gửi mã OTP'}</span>
                  </>
                )}
              </button>

              <p className="mt-3 text-xs leading-relaxed text-[#737373]">
                Chưa thấy email? Vui lòng kiểm tra mục Thư rác (Spam) hoặc đợi hết thời gian chờ
                60 giây để yêu cầu gửi lại.
              </p>
            </div>
          </form>
        </div>

        {/* Cột 2 — Bước 2: Nhập OTP 6 số, Mật khẩu mới và Xác nhận mật khẩu */}
        <div
          className={cn(
            'flex flex-col rounded-xl border p-5 transition-colors',
            isOtpReadyForCurrentEmail
              ? 'border-[#171717]/25 bg-white shadow-xs'
              : 'border-[#E5E7EB] bg-white',
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                isOtpReadyForCurrentEmail
                  ? 'bg-[#212121] text-white'
                  : 'border border-[#D4D4D4] bg-[#F5F5F5] text-[#525252]',
              )}
            >
              2
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#525252]" aria-hidden="true" />
                <h2 className="text-sm font-bold text-[#171717]">Bước 2: Đặt lại mật khẩu</h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#737373]">
                Nhập mã OTP 6 chữ số từ hộp thư và thiết lập mật khẩu mới (tối thiểu{' '}
                {PASSWORD_MIN_LENGTH} ký tự).
              </p>
            </div>
          </div>

          <form onSubmit={handleResetPassword} noValidate className="mt-5 flex flex-1 flex-col gap-4">
            {step2Error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{step2Error}</span>
              </div>
            )}

            {/* Ô nhập mã OTP 6 số */}
            <div>
              <label
                htmlFor={otpFieldId}
                className="mb-1.5 block text-xs font-medium text-[#525252]"
              >
                Mã OTP (6 chữ số)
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
                placeholder="000000"
                aria-invalid={Boolean(resetErrors.otp)}
                aria-describedby={resetErrors.otp ? `${otpFieldId}-error` : undefined}
                className={cn(
                  'h-11 w-full rounded-lg border bg-white px-3.5 font-mono text-sm tracking-[0.28em] text-[#171717] placeholder:tracking-normal placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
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

            {/* Ô nhập Mật khẩu mới có nút ẩn/hiện */}
            <PasswordInputField
              id={newPasswordFieldId}
              name="newPassword"
              label="Mật khẩu mới"
              value={newPassword}
              placeholder={`Tối thiểu ${PASSWORD_MIN_LENGTH} ký tự`}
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

            {/* Ô nhập Xác nhận mật khẩu mới có nút ẩn/hiện */}
            <PasswordInputField
              id={confirmPasswordFieldId}
              name="confirmPassword"
              label="Xác nhận mật khẩu mới"
              value={confirmPassword}
              placeholder="Nhập lại mật khẩu mới"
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
                    confirmPassword: validateConfirmPassword(confirmPassword, newPassword) ?? undefined,
                  }));
                }
              }}
              onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
            />

            <button
              type="submit"
              disabled={isResetting || isSendingOtp}
              className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#212121] px-4 text-xs font-semibold tracking-wider text-white uppercase shadow-xs transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang cập nhật mật khẩu...</span>
                </>
              ) : (
                'ĐẶT LẠI MẬT KHẨU'
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Liên kết quay lại màn hình Đăng nhập */}
      <div className="mt-6 flex items-center justify-center border-t border-[#E5E7EB] pt-4">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] transition-colors hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại Đăng nhập</span>
        </Link>
      </div>
    </section>
  );
}

export default ForgotPasswordPage;
