import {
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';

// ─── Field wrapper ────────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  children: ReactNode;
  required?: boolean;
}

export function Field({ label, children, required }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">
        {label}
        {required && <span className="text-brand-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        'w-full bg-canvas-bg border border-canvas-border rounded-md px-3 py-2',
        'text-sm text-gray-100 placeholder-gray-600',
        'focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500',
        'transition-colors',
        className
      )}
      {...props}
    />
  );
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(
        'w-full bg-canvas-bg border border-canvas-border rounded-md px-3 py-2',
        'text-sm text-gray-100 placeholder-gray-600 resize-none',
        'focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500',
        'transition-colors',
        className
      )}
      rows={3}
      {...props}
    />
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ options, placeholder, className, ...props }: SelectProps) {
  return (
    <select
      className={clsx(
        'w-full bg-canvas-bg border border-canvas-border rounded-md px-3 py-2',
        'text-sm text-gray-100',
        'focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500',
        'transition-colors',
        className
      )}
      {...props}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <div
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative w-10 h-5 rounded-full transition-colors duration-200',
          checked ? 'bg-brand-500' : 'bg-canvas-border'
        )}
      >
        <div
          className={clsx(
            'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200',
            checked ? 'translate-x-5' : 'translate-x-0.5'
          )}
        />
      </div>
      <span className="text-sm text-gray-300">{label}</span>
    </label>
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'ghost',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'rounded-md font-medium transition-colors focus:outline-none',
        size === 'sm' && 'px-2 py-1 text-xs',
        size === 'md' && 'px-3 py-1.5 text-sm',
        variant === 'primary' &&
          'bg-brand-500 hover:bg-brand-600 text-white disabled:opacity-50',
        variant === 'ghost' &&
          'bg-canvas-hover hover:bg-canvas-border text-gray-300',
        variant === 'danger' &&
          'bg-red-900/40 hover:bg-red-900/70 text-red-400',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
