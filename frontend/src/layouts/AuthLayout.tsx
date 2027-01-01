import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';

interface AuthLayoutProps {
  children?: ReactNode;
}

/**
 * Khung bố cục tối giản (Header BookHub + nội dung căn giữa + Footer)
 * dùng cho nhóm màn hình xác thực (SCRUM-83).
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F5] text-[#171717]">
      {/* Header tối giản khớp Figma Frame 01 */}
      <header className="mx-auto w-full max-w-[1040px] shrink-0 px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-xs sm:px-5 sm:py-3.5">
          <Link to="/catalog" className="inline-flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-white">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="truncate text-sm font-bold tracking-tight text-[#171717] sm:text-[15px]">
              BookHub — Quản lý Thư viện
            </span>
          </Link>

          <Link
            to="/catalog"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#525252] transition-colors hover:bg-[#FAFAFA] hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tra cứu sách</span>
          </Link>
        </div>
      </header>

      {/* Vùng thẻ nội dung căn giữa theo chiều ngang & dọc */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        {children ?? <Outlet />}
      </main>

      {/* Footer cố định cuối trang */}
      <footer className="shrink-0 px-4 pt-2 pb-6 text-center text-xs text-[#737373]">
        <p>© 2026 BookHub</p>
      </footer>
    </div>
  );
}

export default AuthLayout;
