import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/**
 * Khối Skeleton Loading cơ bản dùng chung toàn hệ thống (BookHub).
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-md bg-neutral-200/80', className)}
    />
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

/**
 * Khung Skeleton Loading cho bảng dữ liệu chuẩn (header tối + các dòng dữ liệu).
 */
export function TableSkeleton({ rows = 5, columns = 4, className }: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Đang tải dữ liệu bảng"
      className={cn('overflow-hidden rounded-lg border border-[#E5E7EB] bg-white', className)}
    >
      <div className="flex h-10 items-center gap-4 bg-[#171717] px-4">
        {Array.from({ length: columns }).map((_, idx) => (
          <Skeleton
            key={`head-${idx}`}
            className={cn('h-3 bg-neutral-700', idx === 0 ? 'w-1/3' : 'w-20')}
          />
        ))}
      </div>
      <div className="divide-y divide-[#F3F4F6]">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={`row-${rowIdx}`} className="flex h-[52px] items-center gap-4 px-4">
            {Array.from({ length: columns }).map((__, colIdx) => (
              <Skeleton
                key={`cell-${rowIdx}-${colIdx}`}
                className={cn(
                  'h-4',
                  colIdx === 0
                    ? 'flex-1 max-w-[320px]'
                    : colIdx === columns - 1
                      ? 'h-6 w-24 rounded-full'
                      : 'w-20',
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Đang tải dữ liệu...</span>
    </div>
  );
}

/**
 * Khung Skeleton Loading cho màn hình Trang chủ (03) — khớp kích thước thực để hạn chế CLS.
 */
export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Đang tải tổng quan Trang chủ" className="space-y-5">
      {/* 4 thẻ KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={`kpi-${idx}`}
            className="bookhub-card flex h-[124px] items-center justify-between gap-4 p-5"
          >
            <div className="min-w-0 flex-1 space-y-2.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-11 w-11 shrink-0 rounded-[10px]" />
          </div>
        ))}
      </div>

      {/* Thanh tiêu đề & bộ chọn năm biểu đồ */}
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-36" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-44 rounded-lg" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>

      {/* 3 thẻ biểu đồ đường */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={`chart-${idx}`} className="bookhub-card flex h-[312px] flex-col p-5">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
            <div className="mt-4 flex flex-1 items-end gap-2 px-1 pb-2">
              {Array.from({ length: 7 }).map((__, barIdx) => (
                <Skeleton
                  key={`bar-${idx}-${barIdx}`}
                  className={cn(
                    'flex-1 rounded-sm',
                    barIdx % 3 === 0 ? 'h-24' : barIdx % 2 === 0 ? 'h-32' : 'h-16',
                  )}
                />
              ))}
            </div>
            <div className="mt-2 border-t border-[#F3F4F6] pt-2.5">
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>

      {/* Bảng Đầu sách mượn nhiều nhất */}
      <div className="bookhub-card p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-28" />
        </div>
        <TableSkeleton rows={5} columns={4} />
      </div>

      <span className="sr-only">Đang tải dữ liệu Trang chủ...</span>
    </div>
  );
}

export default Skeleton;
