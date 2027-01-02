import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface PaginationProps {
  /** Trang hiện tại, bắt đầu từ 1. */
  page: number;
  /** Tổng số trang; 0 được xem như chưa có trang dữ liệu. */
  totalPages: number;
  /** Tổng số bản ghi. */
  total: number;
  /** Số bản ghi tối đa mỗi trang. */
  pageSize: number;
  /** Được gọi với số trang đích khi người dùng điều hướng. */
  onPageChange: (page: number) => void;
  className?: string;
  ariaLabel?: string;
}

function getVisiblePages(current: number, totalPages: number): number[] {
  const count = Math.max(0, Math.trunc(totalPages));
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);

  const start = Math.max(1, Math.min(current - 2, count - 4));
  return Array.from({ length: 5 }, (_, index) => start + index);
}

/** Phân trang dùng chung theo yêu cầu SCRUM-93; Figma không thể hiện thanh phân trang. */
export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  className,
  ariaLabel = 'Phân trang',
}: PaginationProps) {
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.trunc(total)) : 0;
  const safePageSize = Number.isFinite(pageSize) ? Math.max(0, Math.trunc(pageSize)) : 0;
  const safeTotalPages = Math.max(0, Math.trunc(totalPages));
  const currentPage = safeTotalPages > 0
    ? Math.min(Math.max(1, Math.trunc(page) || 1), safeTotalPages)
    : 0;
  const start = safeTotal > 0 && safePageSize > 0 ? (currentPage - 1) * safePageSize + 1 : 0;
  const end = Math.min(safeTotal, currentPage * safePageSize);
  const pages = getVisiblePages(currentPage, safeTotalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-2.5 shadow-[0_1px_2px_0_rgb(0_0_0/0.04)]',
        className,
      )}
    >
      <p className="text-xs text-[#525252]" aria-live="polite">
        <span className="font-medium text-[#171717]">{start}-{end}</span> /{' '}
        <span className="font-medium text-[#171717]">{safeTotal}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Trang trước"
          className="flex h-8 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:bg-[#FAFAFA] disabled:text-[#A3A3A3]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Trước</span>
        </button>

        {pages.map((pageNumber) => {
          const active = pageNumber === currentPage;
          return (
            <button
              key={pageNumber}
              type="button"
              aria-current={active ? 'page' : undefined}
              aria-label={`Trang ${pageNumber}`}
              onClick={() => onPageChange(pageNumber)}
              className={cn(
                'flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs transition-colors',
                active
                  ? 'border-[#171717] bg-[#171717] font-semibold text-white'
                  : 'border-[#E5E7EB] bg-white font-medium text-[#171717] hover:bg-[#F5F5F5]',
              )}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage === 0 || currentPage >= safeTotalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Trang sau"
          className="flex h-8 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:bg-[#FAFAFA] disabled:text-[#A3A3A3]"
        >
          <span>Sau</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
