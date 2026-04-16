import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

// Protected Route
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// Button
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary', size = 'md', loading, children, className, disabled, ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ink-950 disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-accent hover:bg-accent-light text-ink-950 focus:ring-accent': variant === 'primary',
          'bg-ink-800 hover:bg-ink-700 text-ink-100 border border-ink-600 focus:ring-ink-500': variant === 'secondary',
          'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30 focus:ring-red-500': variant === 'danger',
          'hover:bg-ink-800 text-ink-300 focus:ring-ink-500': variant === 'ghost',
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-sm': size === 'md',
          'px-6 py-3 text-base': size === 'lg',
        },
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
}

// Input
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink-300">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx(
          'w-full px-3 py-2 bg-ink-900 border rounded-lg text-ink-100 placeholder-ink-500 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent',
          error ? 'border-red-500' : 'border-ink-700',
          className
        )}
        {...props}
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

// Select
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink-300">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={clsx(
          'w-full px-3 py-2 bg-ink-900 border rounded-lg text-ink-100 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent',
          error ? 'border-red-500' : 'border-ink-700',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

// Badge
export function Badge({ children, variant = 'default' }: {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}) {
  return (
    <span className={clsx(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      {
        'bg-ink-700 text-ink-200': variant === 'default',
        'bg-green-900/50 text-green-400 border border-green-700/50': variant === 'success',
        'bg-amber-900/50 text-amber-400 border border-amber-700/50': variant === 'warning',
        'bg-red-900/50 text-red-400 border border-red-700/50': variant === 'danger',
      }
    )}>
      {children}
    </span>
  );
}

// Card
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx(
      'bg-ink-900/60 border border-ink-800 rounded-xl backdrop-blur-sm',
      className
    )}>
      {children}
    </div>
  );
}

// Modal
export function Modal({
  open, onClose, title, children,
}: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-ink-900 border border-ink-700 rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-ink-800">
          <h2 className="text-lg font-semibold text-ink-100">{title}</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-200 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// Empty State
export function EmptyState({ icon, title, description }: {
  icon: ReactNode; title: string; description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-ink-600 mb-4">{icon}</div>
      <h3 className="text-lg font-medium text-ink-300 mb-1">{title}</h3>
      <p className="text-sm text-ink-500">{description}</p>
    </div>
  );
}

// Spinner
export function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-8 h-8 text-accent animate-spin" />
    </div>
  );
}

// Stock level bar
export function StockBar({ current, minimum }: { current: number; minimum: number }) {
  const ratio = minimum > 0 ? Math.min(current / (minimum * 2), 1) : 1;
  const isLow = current < minimum;
  return (
    <div className="flex items-center gap-3 min-w-[140px]">
      <div className="flex-1 h-2 bg-ink-800 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-500', {
            'bg-red-500': isLow,
            'bg-amber-500': !isLow && ratio < 0.6,
            'bg-green-500': !isLow && ratio >= 0.6,
          })}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <span className={clsx('text-sm font-mono tabular-nums', {
        'text-red-400': isLow,
        'text-ink-300': !isLow,
      })}>
        {current}
      </span>
    </div>
  );
}
