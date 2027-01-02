import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'primary' | 'success';

export interface ConfirmDialogProps {
  /** Điều khiển trạng thái mở của hộp thoại xác nhận */
  open: boolean;
  /** Callback khi người dùng hủy hoặc đóng hộp thoại */
  onClose: () => void;
  /** Callback khi người dùng bấm nút xác nhận hành động */
  onConfirm: () => void | Promise<void>;
  /** Tiêu đề hiển thị trên header tối của hộp thoại */
  title: string;
  /** Nội dung giải thích hành động cần xác nhận */
  description: ReactNode;
  /** Khối thông tin nổi bật nêu rõ đối tượng bị tác động (ví dụ mã đầu sách, tên độc giả) */
  details?: ReactNode;
  /** Nhãn nút xác nhận (mặc định: 'Xác nhận') */
  confirmLabel?: string;
  /** Nhãn nút hủy (mặc định: 'Hủy') */
  cancelLabel?: string;
  /** Nhãn hiển thị trên nút xác nhận khi đang xử lý (mặc định: 'Đang xử lý...') */
  loadingLabel?: string;
  /** Sắc thái hành động quyết định màu icon và nút xác nhận (mặc định: 'danger') */
  variant?: ConfirmDialogVariant;
  /** Trạng thái đang gọi API; khóa các nút và chặn đóng Modal */
  isLoading?: boolean;
  /** Tùy chỉnh z-index (mặc định 'z-[60]' để hiển thị phía trên Modal đang mở) */
  zIndexClassName?: string;
}

const VARIANT_STYLES: Record<
  ConfirmDialogVariant,
  {
    iconBg: string;
    iconColor: string;
    confirmBtn: string;
    Icon: typeof AlertTriangle;
  }
> = {
  danger: {
    iconBg: 'bg-red-50 border-red-200/80',
    iconColor: 'text-[#DC2626]',
    confirmBtn: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
    Icon: AlertTriangle,
  },
  warning: {
    iconBg: 'bg-amber-50 border-amber-200/80',
    iconColor: 'text-[#D97706]',
    confirmBtn: 'bg-[#D97706] text-white hover:bg-[#B45309]',
    Icon: AlertTriangle,
  },
  primary: {
    iconBg: 'bg-[#F5F5F5] border-[#E5E7EB]',
    iconColor: 'text-[#171717]',
    confirmBtn: 'bg-[#171717] text-white hover:bg-[#262626]',
    Icon: HelpCircle,
  },
  success: {
    iconBg: 'bg-emerald-50 border-emerald-200/80',
    iconColor: 'text-[#047857]',
    confirmBtn: 'bg-[#43A047] text-white hover:bg-[#388E3C]',
    Icon: CheckCircle2,
  },
};

/**
 * Hộp thoại xác nhận dùng chung thay thế hoàn toàn hộp thoại xác nhận mặc định của trình duyệt (SCRUM-92).
 * Tái sử dụng trực tiếp khung Modal chuẩn BookHub (header tối #171717, footer #FAFAFA, ESC/backdrop).
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  details,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  loadingLabel = 'Đang xử lý...',
  variant = 'danger',
  isLoading = false,
  zIndexClassName = 'z-[60]',
}: ConfirmDialogProps) {
  const { iconBg, iconColor, confirmBtn, Icon } = VARIANT_STYLES[variant];

  const handleConfirm = () => {
    if (isLoading) {
      return;
    }
    void onConfirm();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      role="alertdialog"
      closeDisabled={isLoading}
      closeAriaLabel="Đóng hộp thoại xác nhận"
      zIndexClassName={zIndexClassName}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={cn(
              'inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60',
              confirmBtn,
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{loadingLabel}</span>
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
            iconBg,
            iconColor,
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="text-sm leading-relaxed text-[#525252]">{description}</div>
          {details && (
            <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs text-[#171717]">
              {details}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
