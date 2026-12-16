import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '../../lib/cn'

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon?: ReactNode
  hint?: string
}

export const TextInput = forwardRef(function TextInput(
  { label, icon, hint, className, ...props }: TextInputProps,
  ref: Ref<HTMLInputElement>,
) {
  const showIcon = Boolean(icon)

  return (
    <label className="block space-y-2 text-left">
      <span className="block text-sm font-medium text-slate-700">
        {label}
      </span>
      <div className="relative">
        {showIcon && icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200',
            showIcon && 'pl-12',
            className,
          )}
          {...props}
        />
      </div>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </label>
  )
})

