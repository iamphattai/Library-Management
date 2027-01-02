import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type ModalPlacement = 'center' | 'top';

export interface ModalProps {
  /** Điều khiển trạng thái đóng/mở của Modal (controlled từ bên ngoài) */
  open: boolean;
  /** Callback gọi khi người dùng đóng Modal hợp lệ (nút X, phím ESC hoặc click backdrop) */
  onClose: () => void;
  /** Tiêu đề hiển thị trên phần header tối #171717 */
  title: ReactNode;
  /** Mô tả phụ hiển thị dưới tiêu đề (tùy chọn) */
  subtitle?: ReactNode;
  /** Icon đặt bên trái tiêu đề trong header (tùy chọn) */
  icon?: ReactNode;
  /** Nội dung bổ sung bên phải header trước nút đóng (ví dụ Badge trạng thái) */
  headerExtra?: ReactNode;
  /** Nội dung chính trong thân Modal */
  children: ReactNode;
  /** Vùng nút hành động ở chân Modal nền #FAFAFA (không truyền sẽ không hiển thị footer) */
  footer?: ReactNode;
  /** Kích thước chiều rộng tối đa của Modal (mặc định: 'md') */
  size?: ModalSize;
  /** Vị trí căn dọc của Modal trên màn hình (mặc định: 'center', dùng 'top' cho Quick Search) */
  placement?: ModalPlacement;
  /** Cho phép đóng khi click ra vùng backdrop ngoài Modal (mặc định: true) */
  closeOnBackdrop?: boolean;
  /** Cho phép đóng khi nhấn phím ESC (mặc định: true) */
  closeOnEsc?: boolean;
  /** Hiển thị nút X đóng ở góc phải header (mặc định: true) */
  showCloseButton?: boolean;
  /** Khóa toàn bộ thao tác đóng khi đang gửi request/xử lý (mặc định: false) */
  closeDisabled?: boolean;
  /** Nhãn aria cho nút đóng (mặc định: 'Đóng hộp thoại') */
  closeAriaLabel?: string;
  /** Vai trò ARIA ('dialog' cho Modal thường, 'alertdialog' cho ConfirmDialog) */
  role?: 'dialog' | 'alertdialog';
  /** Tùy chỉnh class vùng nội dung body */
  bodyClassName?: string;
  /** Tùy chỉnh class vùng footer */
  footerClassName?: string;
  /** Tùy chỉnh class khung chính của Modal */
  className?: string;
  /** Tùy chỉnh z-index khi cần mở chồng Modal (ví dụ ConfirmDialog dùng 'z-[60]') */
  zIndexClassName?: string;
}

const MODAL_SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-[440px]',
  md: 'max-w-[520px]',
  lg: 'max-w-[680px]',
  xl: 'max-w-[820px]',
  '2xl': 'max-w-[960px]',
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'textarea:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

// Ngăn xếp quản lý các Modal đang mở để khóa cuộn nền an toàn và xử lý ESC theo thứ tự LIFO
const openModalStack: string[] = [];
let savedBodyOverflow: string | null = null;

function registerOpenModal(id: string): void {
  if (openModalStack.length === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  if (!openModalStack.includes(id)) {
    openModalStack.push(id);
  }
}

function unregisterOpenModal(id: string): void {
  const index = openModalStack.lastIndexOf(id);
  if (index !== -1) {
    openModalStack.splice(index, 1);
  }
  if (openModalStack.length === 0 && savedBodyOverflow !== null) {
    document.body.style.overflow = savedBodyOverflow;
    savedBodyOverflow = null;
  }
}

function isTopMostModal(id: string): boolean {
  return openModalStack.length > 0 && openModalStack[openModalStack.length - 1] === id;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter(
    (node) =>
      !node.hasAttribute('disabled') &&
      node.getAttribute('aria-hidden') !== 'true' &&
      (node.offsetParent !== null || node.getClientRects().length > 0),
  );
}

/**
 * Khung Modal chuẩn BookHub (SCRUM-92):
 * - Header tối #171717, body trắng tự cuộn dọc trong max-h-[90vh], footer #FAFAFA tùy chọn.
 * - Render qua Portal vào document.body, khóa cuộn nền theo stack hỗ trợ mở chồng nhiều Modal.
 * - Hỗ trợ đóng bằng ESC (chỉ đóng Modal trên cùng), click backdrop an toàn, giữ focus trong Modal và trả focus khi đóng.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  headerExtra,
  children,
  footer,
  size = 'md',
  placement = 'center',
  closeOnBackdrop = true,
  closeOnEsc = true,
  showCloseButton = true,
  closeDisabled = false,
  closeAriaLabel = 'Đóng hộp thoại',
  role = 'dialog',
  bodyClassName,
  footerClassName,
  className,
  zIndexClassName = 'z-50',
}: ModalProps) {
  const modalId = useId();
  const titleId = `${modalId}-title`;
  const subtitleId = `${modalId}-subtitle`;

  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropPointerDownRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const closeOnEscRef = useRef(closeOnEsc);
  const closeDisabledRef = useRef(closeDisabled);

  useEffect(() => {
    onCloseRef.current = onClose;
    closeOnEscRef.current = closeOnEsc;
    closeDisabledRef.current = closeDisabled;
  }, [onClose, closeOnEsc, closeDisabled]);

  // Quản lý vòng đời mở Modal: khóa cuộn nền, xử lý phím ESC + Tab focus trap, khôi phục focus khi đóng
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    registerOpenModal(modalId);

    const focusTimer = window.setTimeout(() => {
      const dialogNode = dialogRef.current;
      if (dialogNode && !dialogNode.contains(document.activeElement)) {
        dialogNode.focus();
      }
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopMostModal(modalId)) {
        return;
      }

      if (event.key === 'Escape') {
        if (closeOnEscRef.current && !closeDisabledRef.current) {
          event.preventDefault();
          event.stopImmediatePropagation();
          onCloseRef.current();
        }
        return;
      }

      if (event.key === 'Tab') {
        const dialogNode = dialogRef.current;
        if (!dialogNode) {
          return;
        }

        const focusables = getFocusableElements(dialogNode);
        if (focusables.length === 0) {
          event.preventDefault();
          dialogNode.focus();
          return;
        }

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];
        const activeElement = document.activeElement;

        if (event.shiftKey) {
          if (activeElement === firstElement || !dialogNode.contains(activeElement)) {
            event.preventDefault();
            lastElement.focus();
          }
        } else if (activeElement === lastElement || !dialogNode.contains(activeElement)) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      unregisterOpenModal(modalId);

      if (previousFocusedElement && document.contains(previousFocusedElement)) {
        previousFocusedElement.focus();
      }
    };
  }, [open, modalId]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const handleRequestClose = () => {
    if (closeDisabled) {
      return;
    }
    onClose();
  };

  return createPortal(
    <div
      className={cn(
        'animate-fade-in fixed inset-0 flex justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[1px]',
        placement === 'top' ? 'items-start pt-16 sm:pt-20' : 'items-center',
        zIndexClassName,
      )}
      onMouseDown={(event) => {
        backdropPointerDownRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (
          closeOnBackdrop &&
          !closeDisabled &&
          backdropPointerDownRef.current &&
          event.target === event.currentTarget
        ) {
          onClose();
        }
        backdropPointerDownRef.current = false;
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        className={cn(
          'animate-slide-up relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl focus:outline-none',
          placement === 'center' && 'my-auto',
          MODAL_SIZE_CLASSES[size],
          className,
        )}
      >
        {/* Header tối #171717 chuẩn BookHub */}
        <div className="flex shrink-0 items-start justify-between gap-4 bg-[#171717] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            {icon && (
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              <h2 id={titleId} className="text-base font-bold tracking-tight text-white">
                {title}
              </h2>
              {subtitle && (
                <p id={subtitleId} className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {headerExtra}
            {showCloseButton && (
              <button
                type="button"
                onClick={handleRequestClose}
                disabled={closeDisabled}
                aria-label={closeAriaLabel}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Thân Modal nền trắng, tự cuộn dọc khi nội dung dài */}
        <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6', bodyClassName)}>
          {children}
        </div>

        {/* Footer nền #FAFAFA (hiển thị khi có truyền prop footer) */}
        {footer !== undefined && footer !== null && (
          <div
            className={cn(
              'flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-[#FAFAFA] px-5 py-3.5 sm:px-6',
              footerClassName,
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
