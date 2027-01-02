import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'dark';
export type BadgeSize = 'sm' | 'md';
export type BadgeRounded = 'md' | 'full';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  rounded?: BadgeRounded;
  dot?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: 'border-[#BBF7D0] bg-[#E8F5E9] text-[#2E7D32]',
  danger: 'border-[#FECACA] bg-[#FEE2E2] text-[#DC2626]',
  warning: 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]',
  info: 'border-[#BFDBFE] bg-[#E3F2FD] text-[#1E88E5]',
  neutral: 'border-[#E5E7EB] bg-[#F3F4F6] text-[#525252]',
  dark: 'border-[#262626] bg-[#262626] text-white',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  success: 'bg-[#43A047]',
  danger: 'bg-[#DC2626]',
  warning: 'bg-[#D97706]',
  info: 'bg-[#2563EB]',
  neutral: 'bg-[#737373]',
  dark: 'bg-white',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
};

const ROUNDED_CLASSES: Record<BadgeRounded, string> = {
  md: 'rounded-md',
  full: 'rounded-full',
};

/**
 * Component Badge 6 màu trạng thái chuẩn BookHub (luôn giữ whitespace-nowrap).
 */
export function Badge({
  variant = 'neutral',
  size = 'md',
  rounded = 'full',
  dot = false,
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border font-semibold leading-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        ROUNDED_CLASSES[rounded],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT_CLASSES[variant])}
          aria-hidden="true"
        />
      )}
      {!dot && icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
