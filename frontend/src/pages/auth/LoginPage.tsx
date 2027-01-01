import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors } from '@/services/api';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';
import { validateLoginIdentifier, validateLoginPassword } from '@/utils/validators';

const REMEMBERED_IDENTIFIER_KEY = 'bookhub-remembered-identifier';

interface LoginFieldErrors {
  identifier?: string;
  password?: string;
}

interface RedirectLocationState {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
}

function readRememberedIdentifier(): string {
  try {
    return localStorage.getItem(REMEMBERED_IDENTIFIER_KEY) ?? '';
  } catch {
    return '';
  }
}

function saveRememberedIdentifier(identifier: string, remember: boolean): void {
  try {
    if (remember && identifier.trim() !== '') {
      localStorage.setItem(REMEMBERED_IDENTIFIER_KEY, identifier.trim());
    } else {
      localStorage.removeItem(REMEMBERED_IDENTIFIER_KEY);
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

function resolvePostLoginPath(state: unknown): string {
  const from = (state as RedirectLocationState | null)?.from;
  const pathname = from?.pathname;

  if (
    typeof pathname === 'string' &&
    pathname.startsWith('/') &&
    !pathname.startsWith('//') &&
    pathname !== '/login' &&
    pathname !== '/forgot-password' &&
    pathname !== '/catalog'
  ) {
    return `${pathname}${from?.search ?? ''}${from?.hash ?? ''}`;
  }

  return '/';
}

/**
 * Màn hình Đăng nhập BookHub (Figma Frame 01 — SCRUM-83).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const initialIdentifier = readRememberedIdentifier();
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(initialIdentifier !== '');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const nextErrors: LoginFieldErrors = {};

    const identifierError = validateLoginIdentifier(identifier);
    if (identifierError) {
      nextErrors.identifier = identifierError;
    }

    const passwordError = validateLoginPassword(password);
    if (passwordError) {
      nextErrors.password = passwordError;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!validateForm()) {
      return;
    }

    const trimmedIdentifier = identifier.trim();
    setIsSubmitting(true);

    try {
      const response = await authService.login({
        identifier: trimmedIdentifier,
        password,
      });

      if (!response.success || !response.data?.accessToken || !response.data?.user) {
        setFormError('Phản hồi đăng nhập không hợp lệ. Vui lòng thử lại.');
        return;
      }

      saveRememberedIdentifier(trimmedIdentifier, rememberMe);
      setAuth(response.data.accessToken, response.data.user);
      toast.success(response.message || 'Đăng nhập thành công.');

      const targetPath = resolvePostLoginPath(location.state);
      navigate(targetPath, { replace: true });
    } catch (error: unknown) {
      const apiFieldErrors = getApiFieldErrors(error);
      const nextFieldErrors: LoginFieldErrors = {};

      if (apiFieldErrors.identifier) {
        nextFieldErrors.identifier = apiFieldErrors.identifier;
      }
      if (apiFieldErrors.password) {
        nextFieldErrors.password = apiFieldErrors.password;
      }

      if (Object.keys(nextFieldErrors).length > 0) {
        setFieldErrors(nextFieldErrors);
      }

      const errorMessage = getApiErrorMessage(
        error,
        'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.',
      );
      setFormError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="login-heading"
      className="animate-slide-up w-full max-w-[420px] rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-md sm:p-7"
    >
      {/* Header tối bo góc chuẩn Material Dashboard (Figma Frame 01) */}
      <div className="rounded-xl bg-[#212121] px-5 py-7 text-center shadow-xs">
        <h1 id="login-heading" className="text-xl font-bold tracking-tight text-white">
          Đăng nhập
        </h1>
        <p className="mt-1.5 text-xs text-[#A3A3A3]">Nhập thông tin tài khoản BookHub</p>
      </div>

      {/* Biểu mẫu đăng nhập */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-[#DC2626]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {/* Ô nhập Mã nhân viên hoặc Email */}
        <div>
          <label
            htmlFor="login-identifier"
            className="mb-1.5 block text-xs font-medium text-[#525252]"
          >
            Mã nhân viên hoặc Email
          </label>
          <input
            id="login-identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            autoFocus
            value={identifier}
            disabled={isSubmitting}
            onChange={(event) => {
              setIdentifier(event.target.value);
              if (fieldErrors.identifier) {
                setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
              }
              if (formError) {
                setFormError(null);
              }
            }}
            placeholder="Nhập mã nhân viên / email"
            aria-invalid={Boolean(fieldErrors.identifier)}
            aria-describedby={fieldErrors.identifier ? 'login-identifier-error' : undefined}
            className={cn(
              'h-11 w-full rounded-lg border bg-white px-3.5 font-mono text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
              fieldErrors.identifier
                ? 'border-[#DC2626] focus:border-[#DC2626]'
                : 'border-[#E5E7EB] focus:border-[#171717]',
            )}
          />
          {fieldErrors.identifier && (
            <p id="login-identifier-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {fieldErrors.identifier}
            </p>
          )}
        </div>

        {/* Ô nhập Mật khẩu kèm nút ẩn/hiện */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-[#525252]"
          >
            Mật khẩu
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              disabled={isSubmitting}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
                if (formError) {
                  setFormError(null);
                }
              }}
              placeholder="Nhập mật khẩu"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              className={cn(
                'h-11 w-full rounded-lg border bg-white py-2 pr-11 pl-3.5 text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
                fieldErrors.password
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#E5E7EB] focus:border-[#171717]',
              )}
            />
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isSubmitting}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#737373] transition-colors hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="login-password-error" role="alert" className="mt-1.5 text-xs text-[#DC2626]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* Hàng Ghi nhớ đăng nhập & Quên mật khẩu */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label
            htmlFor="login-remember"
            className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#737373] select-none transition-colors hover:text-[#171717]"
          >
            <input
              id="login-remember"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              disabled={isSubmitting}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer rounded border-[#D4D4D4] accent-[#171717]"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-[#171717] transition-colors hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        {/* Nút Đăng nhập */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#212121] px-4 text-xs font-semibold tracking-wider text-white uppercase shadow-xs transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang đăng nhập...</span>
            </>
          ) : (
            'ĐĂNG NHẬP'
          )}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;
