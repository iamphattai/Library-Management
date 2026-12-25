import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  redirectTo?: string;
  children?: ReactNode;
}

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên',
  NHANVIEN: 'Nhân viên thủ thư',
};

function SessionLoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F5] px-4 text-[#171717]">
      <div className="bookhub-card flex items-center gap-3 px-5 py-4">
        <Loader2 className="h-5 w-5 animate-spin text-[#171717]" aria-hidden="true" />
        <span className="text-sm font-medium text-[#525252]">Đang tải phiên làm việc...</span>
      </div>
    </div>
  );
}

interface ForbiddenViewProps {
  currentRole: UserRole;
  allowedRoles: UserRole[];
}

function ForbiddenView({ currentRole, allowedRoles }: ForbiddenViewProps) {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[calc(100vh-11rem)] items-center justify-center p-4">
      <div className="bookhub-card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
          HTTP 403
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#171717]">Không có quyền truy cập</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#525252]">
          Tài khoản hiện tại có vai trò{' '}
          <span className="font-semibold text-[#171717]">{ROLE_LABELS[currentRole]}</span>. Khu vực
          này chỉ dành cho{' '}
          <span className="font-semibold text-[#171717]">
            {allowedRoles.map((role) => ROLE_LABELS[role]).join(' / ')}
          </span>
          .
        </p>
        <button
          type="button"
          onClick={() => navigate('/', { replace: true })}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay về Trang chủ
        </button>
      </div>
    </div>
  );
}

/**
 * Bảo vệ các route yêu cầu đăng nhập JWT và phân quyền vai trò (ADMIN / NHANVIEN).
 */
export function ProtectedRoute({
  allowedRoles,
  redirectTo = '/login',
  children,
}: ProtectedRouteProps) {
  const location = useLocation();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  if (!isHydrated) {
    return <SessionLoadingScreen />;
  }

  if (!token || !user || !isAuthenticated) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <ForbiddenView currentRole={user.role} allowedRoles={allowedRoles} />;
  }

  return children ? <>{children}</> : <Outlet />;
}

interface GuestOnlyRouteProps {
  children?: ReactNode;
}

/**
 * Ngăn người dùng đã đăng nhập quay lại các màn xác thực công khai (/login, /forgot-password).
 */
export function GuestOnlyRoute({ children }: GuestOnlyRouteProps) {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  if (!isHydrated) {
    return <SessionLoadingScreen />;
  }

  if (token && user && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}

export default ProtectedRoute;
