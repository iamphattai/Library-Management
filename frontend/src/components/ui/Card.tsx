import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  headerAction?: ReactNode;
  footer?: ReactNode;
  padding?: CardPadding;
  hoverable?: boolean;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

/**
 * Component Card chuẩn BookHub (nền trắng #FFFFFF, viền #E5E7EB, bo góc rounded-xl).
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    title,
    subtitle,
    headerAction,
    footer,
    padding = 'md',
    hoverable = false,
    className,
    headerClassName,
    bodyClassName,
    footerClassName,
    children,
    ...rest
  },
  ref,
) {
  const hasHeader = Boolean(title || subtitle || headerAction);

  return (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border border-[#E5E7EB] bg-white shadow-[0_1px_2px_0_rgb(0_0_0/0.04)]',
        hoverable && 'transition-all hover:border-[#D4D4D4] hover:shadow-sm',
        className,
      )}
      {...rest}
    >
      {hasHeader && (
        <div
          className={cn(
            'flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4',
            headerClassName,
          )}
        >
          <div className="min-w-0 flex-1">
            {title && (
              <h3 className="truncate text-sm font-semibold text-[#171717] sm:text-base">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs leading-relaxed text-[#737373]">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className={cn(PADDING_CLASSES[padding], bodyClassName)}>{children}</div>

      {footer && (
        <div
          className={cn(
            'rounded-b-xl border-t border-[#E5E7EB] bg-[#FAFAFA] px-5 py-3.5',
            footerClassName,
          )}
        >
          {footer}
        </div>
      )}
    </div>
  );
});

Card.displayName = 'Card';

export default Card;
