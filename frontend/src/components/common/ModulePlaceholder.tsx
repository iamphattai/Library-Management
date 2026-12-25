import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface ModulePlaceholderProps {
  title: string;
  description: string;
  taskKey: string;
  icon: LucideIcon;
  backTo?: string;
  backLabel?: string;
  fullPage?: boolean;
}

/**
 * Khung màn hình tạm đồng bộ BookHub cho các phân hệ chưa tới task triển khai.
 */
export function ModulePlaceholder({
  title,
  description,
  taskKey,
  icon: Icon,
  backTo,
  backLabel = 'Quay về Trang chủ',
  fullPage = false,
}: ModulePlaceholderProps) {
  const card = (
    <div className="bookhub-card w-full max-w-2xl p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#171717] text-white">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-xs font-medium text-[#525252]">
            {taskKey}
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#171717]">{title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#525252]">{description}</p>
          {backTo && (
            <Link
              to={backTo}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {backLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F5] p-4">
        {card}
      </div>
    );
  }

  return card;
}
