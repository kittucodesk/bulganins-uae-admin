import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronLeft, ChevronRight, Inbox, Loader2, X } from "lucide-react";
import type { ApiPagination } from "../lib/api";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "navy" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
}) {
  const variants = {
    primary: "bg-[#4B0C19] hover:bg-[#6B1828] text-white border border-transparent",
    navy: "bg-[#071D3A] hover:bg-[#0E2E58] text-white border border-transparent",
    secondary: "bg-white hover:bg-[#F6F6F5] text-[#1D2025] border border-black/15",
    danger: "bg-red-600 hover:bg-red-700 text-white border border-transparent",
    ghost: "bg-transparent hover:bg-black/5 text-[#1D2025] border border-transparent",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-[11px] rounded-lg gap-1.5",
    md: "px-4 py-2 text-xs rounded-xl gap-2",
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
    />
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger" | "navy" | "burgundy";
  children: ReactNode;
}) {
  const tones = {
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-red-50 text-red-800 border-red-200",
    navy: "bg-[#071D3A]/10 text-[#071D3A] border-[#071D3A]/20",
    burgundy: "bg-[#4B0C19]/10 text-[#4B0C19] border-[#4B0C19]/20",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#071D3A] leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-[#69717A] mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-black/10 shadow-xs ${className}`}>
      {children}
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-16 text-xs text-[#69717A] gap-2">
      <Loader2 className="w-4 h-4 animate-spin text-[#4B0C19]" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#F6F6F5] flex items-center justify-center text-[#69717A] mb-3">
        <Inbox className="w-6 h-6" />
      </div>
      <h3 className="font-display text-xl font-bold text-[#1D2025]">{title}</h3>
      {description && <p className="text-xs text-[#69717A] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PaginationBar({
  pagination,
  onPageChange,
}: {
  pagination?: ApiPagination;
  onPageChange: (page: number) => void;
}) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-black/10 text-xs text-[#69717A]">
      <span>
        Page <strong className="text-[#1D2025]">{pagination.page}</strong> of{" "}
        <strong className="text-[#1D2025]">{pagination.totalPages}</strong> ({pagination.total} records)
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  maxWidth = "max-w-3xl",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#071D3A]/60 backdrop-blur-xs" onClick={onClose} />
      <div className={`relative z-10 w-full ${maxWidth} bg-white rounded-2xl border border-black/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/10">
          <h2 className="font-display text-2xl font-bold text-[#071D3A]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#69717A] hover:text-[#1D2025] hover:bg-[#F6F6F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6 admin-scroll flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-black/10 bg-[#FAFAF9] flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  loading = false,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={loading}>
            {loading ? "Working..." : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-xs text-[#69717A] leading-relaxed">{message}</p>
    </Modal>
  );
}

export function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#1D2025]">
        {label} {required && <span className="text-[#4B0C19]">*</span>}
      </label>
      {children}
      {hint && <p className="text-[10px] text-[#69717A]">{hint}</p>}
    </div>
  );
}

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-[#FAFAF9] border border-black/15 rounded-xl px-3.5 py-2 text-xs text-[#1D2025] outline-none focus:bg-white focus:border-[#4B0C19] transition-colors ${className}`}
    />
  );
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full bg-[#FAFAF9] border border-black/15 rounded-xl px-3 py-2 text-xs text-[#1D2025] outline-none focus:bg-white focus:border-[#4B0C19] transition-colors ${className}`}
    />
  );
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full bg-[#FAFAF9] border border-black/15 rounded-xl px-3.5 py-2 text-xs text-[#1D2025] outline-none focus:bg-white focus:border-[#4B0C19] transition-colors ${className}`}
    />
  );
}
