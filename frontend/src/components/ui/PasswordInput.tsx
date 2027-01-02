import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
  requiredMark?: boolean;
  defaultVisible?: boolean;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  containerClassName?: string;
  inputClassName?: string;
}

/**
 * Component PasswordInput chuẩn BookHub kèm nút ẩn/hiện mật khẩu (Eye/EyeOff) không làm mất focus.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    {
      id,
      label,
      error,
      helperText,
      requiredMark = false,
      defaultVisible = false,
      showPasswordLabel = 'Hiện mật khẩu',
      hidePasswordLabel = 'Ẩn mật khẩu',
      disabled = false,
      containerClassName,
      inputClassName,
      className,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const [isVisible, setIsVisible] = useState(defaultVisible);

    const describedBy = error ? errorId : helperText ? helperId : undefined;

    return (
      <div className={cn('w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-medium text-[#525252]"
          >
            {label}
            {requiredMark && (
              <span className="ml-0.5 text-[#DC2626]" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isVisible ? 'text' : 'password'}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              'h-11 w-full rounded-lg border bg-white py-2 pr-11 pl-3.5 text-sm text-[#171717] placeholder:text-[#A3A3A3] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:bg-[#FAFAFA]',
              error
                ? 'border-[#DC2626] focus:border-[#DC2626]'
                : 'border-[#E5E7EB] focus:border-[#171717]',
              inputClassName,
              className,
            )}
            {...rest}
          />

          <button
            type="button"
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setIsVisible((prev) => !prev)}
            aria-label={isVisible ? hidePasswordLabel : showPasswordLabel}
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-[#737373] transition-colors hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isVisible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {error ? (
          <p id={errorId} role="alert" className="mt-1.5 text-xs text-[#DC2626]">
            {error}
          </p>
        ) : (
          helperText && (
            <p id={helperId} className="mt-1.5 text-xs text-[#737373]">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
