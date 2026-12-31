import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  Tags,
  TrendingUp,
  User,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';
import type { UserRole } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

interface PageMeta {
  breadcrumb: string;
  title: string;
  description: string;
}

const BUSINESS_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Trang chủ', icon: LayoutDashboard, end: true },
  { to: '/books', label: 'Sách', icon: BookOpen },
  { to: '/categories', label: 'Thể loại', icon: Tags },
  { to: '/readers', label: 'Độc giả', icon: Users },
  { to: '/borrow-tickets', label: 'Mượn & Trả', icon: ArrowLeftRight },
  { to: '/fines', label: 'Phiếu phạt', icon: Receipt },
  { to: '/reports', label: 'Báo cáo', icon: TrendingUp },
];

const DEFAULT_PAGE_META: PageMeta = {
  breadcrumb: 'Trang chủ',
  title: 'Trang chủ',
  description: 'Tổng quan đầu sách, lượt mượn trả và tình trạng kho sách.',
};

const ROUTE_META: Record<string, PageMeta> = {
  '/': DEFAULT_PAGE_META,
  '/books': {
    breadcrumb: 'Sách',
    title: 'Quản lý Sách',
    description: 'Danh mục đầu sách, tác giả và số lượng trong kho.',
  },
  '/categories': {
    breadcrumb: 'Thể loại',
    title: 'Quản lý Thể loại',
    description: 'Phân loại danh mục sách theo hệ thống mã DDC.',
  },
  '/readers': {
    breadcrumb: 'Độc giả',
    title: 'Quản lý Độc giả',
    description: 'Danh sách bạn đọc, thẻ thư viện và lịch sử mượn.',
  },
  '/borrow-tickets': {
    breadcrumb: 'Mượn & Trả',
    title: 'Mượn & Trả sách',
    description: 'Lập phiếu mượn, ghi nhận trả sách và theo dõi hạn trả.',
  },
  '/fines': {
    breadcrumb: 'Phiếu phạt',
    title: 'Quản lý Phiếu phạt',
    description: 'Theo dõi tiền phạt trễ hạn, hư hỏng và xác nhận thu phạt.',
  },
  '/reports': {
    breadcrumb: 'Báo cáo',
    title: 'Báo cáo & Thống kê',
    description: 'Tổng hợp số liệu mượn trả và tình hình khai thác kho sách.',
  },
  '/profile': {
    breadcrumb: 'Hồ sơ cá nhân',
    title: 'Hồ sơ cá nhân',
    description: 'Thông tin tài khoản và hoạt động xử lý công việc cá nhân.',
  },
  '/staffs': {
    breadcrumb: 'Hồ sơ & Nhân sự',
    title: 'Hồ sơ & Quản trị Nhân sự',
    description: 'Thông tin tài khoản cá nhân và cấp tài khoản nhân viên thư viện.',
  },
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị viên',
  NHANVIEN: 'Nhân viên',
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function resolvePageMeta(pathname: string): PageMeta {
  if (ROUTE_META[pathname]) {
    return ROUTE_META[pathname];
  }
  const matchedEntry = Object.entries(ROUTE_META).find(
    ([path]) => path !== '/' && pathname.startsWith(`${path}/`),
  );
  return matchedEntry ? matchedEntry[1] : DEFAULT_PAGE_META;
}

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const isAdmin = user?.role === 'ADMIN';
  const accountNavItem: NavItem = useMemo(
    () =>
      isAdmin
        ? { to: '/staffs', label: 'Hồ sơ & Nhân sự', icon: UserCog }
        : { to: '/profile', label: 'Hồ sơ cá nhân', icon: User },
    [isAdmin],
  );

  const pageMeta = resolvePageMeta(location.pathname);

  // Tự đóng drawer mobile và popover khi chuyển trang
  useEffect(() => {
    setIsDrawerOpen(false);
    setIsNotificationOpen(false);
  }, [location.pathname]);

  // Khóa cuộn nền khi mở drawer mobile trên màn hình nhỏ
  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isDrawerOpen]);

  // Phím tắt toàn cục Ctrl+K (Tìm kiếm nhanh) và ESC (đóng drawer/panel)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsNotificationOpen(false);
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (event.key === 'Escape') {
        setIsDrawerOpen(false);
        setIsSearchOpen(false);
        setIsNotificationOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Đóng popover Thông báo khi bấm ra ngoài
  useEffect(() => {
    if (!isNotificationOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotificationOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderNavLink = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            isActive
              ? 'bg-[#171717] text-white shadow-xs'
              : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717]',
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={cn(
                'h-4 w-4 shrink-0',
                isActive ? 'text-white' : 'text-[#737373] group-hover:text-[#171717]',
              )}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E5E7EB] px-4">
        <NavLink to="/" className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-white">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-bold tracking-tight text-[#171717]">BookHub</p>
            <p className="truncate text-[11px] font-medium text-[#737373]">Quản lý Thư viện</p>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setIsDrawerOpen(false)}
          aria-label="Đóng thanh điều hướng"
          className="rounded-lg p-1.5 text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation links */}
      <nav aria-label="Điều hướng chính" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            Nghiệp vụ
          </p>
          <div className="space-y-1">{BUSINESS_NAV_ITEMS.map(renderNavLink)}</div>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            Tài khoản
          </p>
          <div className="space-y-1">
            {renderNavLink(accountNavItem)}
            <NavLink
              to="/catalog"
              className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717]"
            >
              <Globe
                className="h-4 w-4 shrink-0 text-[#737373] group-hover:text-[#171717]"
                aria-hidden="true"
              />
              <span className="truncate">Tra cứu công khai</span>
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Sidebar footer: current user & logout */}
      <div className="shrink-0 border-t border-[#E5E7EB] p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-[#FAFAFA] px-2.5 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171717] text-xs font-semibold text-white">
            {getInitials(user?.HoTen ?? 'BookHub')}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold text-[#171717]">
              {user?.HoTen ?? 'Người dùng'}
            </p>
            <p className="truncate font-mono text-[11px] text-[#737373]">
              {user?.MaNV ?? '---'} · {user ? ROLE_LABELS[user.role] : '---'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-medium text-[#525252] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626]"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          Đăng xuất
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#F5F5F5] text-[#171717]">
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[244px] border-r border-[#E5E7EB] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[264px] max-w-[85vw] flex-col border-r border-[#E5E7EB] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-[244px]">
        {/* Sticky topbar */}
        <header className="sticky top-0 z-20 flex min-h-[76px] shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white/95 px-4 py-2.5 backdrop-blur-sm sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Mở thanh điều hướng"
              className="rounded-lg border border-[#E5E7EB] bg-white p-2 text-[#171717] transition-colors hover:bg-[#F5F5F5] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs text-[#737373]">
                Trang <span className="mx-1 text-[#A3A3A3]">/</span>
                <span className="font-medium text-[#171717]">{pageMeta.breadcrumb}</span>
              </p>
              <h1 className="truncate text-base font-bold text-[#171717] sm:text-lg">
                {pageMeta.title}
              </h1>
              <p className="mt-0.5 truncate text-xs text-[#737373]">{pageMeta.description}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Quick search trigger */}
            <button
              type="button"
              onClick={() => {
                setIsNotificationOpen(false);
                setIsSearchOpen(true);
              }}
              className="flex h-9 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 text-sm text-[#737373] transition-colors hover:border-[#D4D4D4] hover:bg-white hover:text-[#171717] sm:min-w-[200px] sm:justify-start sm:px-3"
              aria-label="Tìm kiếm nhanh"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Tìm kiếm nhanh...</span>
            </button>

            {/* Primary CTA: Lập phiếu mượn */}
            <button
              type="button"
              onClick={() => navigate('/borrow-tickets?action=create')}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#171717] px-3 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Lập phiếu mượn</span>
            </button>

            {/* Notification trigger — không hiển thị badge đỏ trên header */}
            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                onClick={() => setIsNotificationOpen((prev) => !prev)}
                aria-label="Thông báo"
                aria-expanded={isNotificationOpen}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </button>

              {isNotificationOpen && (
                <div
                  role="dialog"
                  aria-label="Thông báo hệ thống"
                  className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-lg"
                >
                  <div className="flex items-center justify-between bg-[#171717] px-4 py-3 text-white">
                    <span className="text-sm font-semibold">Thông báo</span>
                    <button
                      type="button"
                      onClick={() => setIsNotificationOpen(false)}
                      aria-label="Đóng thông báo"
                      className="rounded p-0.5 text-neutral-300 transition-colors hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="px-4 py-6 text-center">
                    <Bell className="mx-auto h-6 w-6 text-[#A3A3A3]" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-[#171717]">Chưa có thông báo mới</p>
                    <p className="mt-1 text-xs text-[#737373]">
                      Bảng cảnh báo quá hạn, hết kho và phiếu phạt sẽ được kết nối ở SCRUM-125.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page outlet */}
        <main className="min-w-0 flex-1 animate-fade-in p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {/* Quick search placeholder modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-20 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm nhanh"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#171717] px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm font-semibold">Tìm kiếm nhanh</span>
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Đóng tìm kiếm nhanh"
                className="rounded p-0.5 text-neutral-300 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 text-sm text-[#525252]">
              <p className="font-medium text-[#171717]">
                Khung tìm kiếm toàn hệ thống đã sẵn sàng (nhấn ESC để đóng).
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#737373]">
                Giao diện ô nhập, tab lọc (Đầu sách, Độc giả, Phiếu mượn) và kết nối API{' '}
                <code className="rounded bg-[#F5F5F5] px-1 py-0.5 font-mono text-[#171717]">
                  GET /search
                </code>{' '}
                sẽ được hoàn thiện trong task <span className="font-mono">SCRUM-124</span>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MainLayout;
