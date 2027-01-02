import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

/**
 * Component EmptyState dùng chung hiển thị trạng thái trống dữ liệu cho bảng, danh sách và panel.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'px-4 py-8' : 'px-6 py-12 sm:py-14',
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] text-[#737373]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-[#171717] sm:text-base">{title}</h3>

      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#737373] sm:text-sm">
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>
      )}
    </div>
  );
}

export default EmptyState;
