"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,0.25)] hover:bg-white/92 active:bg-white/85",
  secondary:
    "bg-white/10 text-white border border-white/30 hover:bg-white/16 hover:border-white/45",
  ghost: "bg-transparent text-white/80 hover:bg-white/10 hover:text-white",
  danger:
    "bg-[rgba(255,107,122,0.18)] text-[#ffb0b8] border border-[rgba(255,107,122,0.3)] hover:bg-[rgba(255,107,122,0.28)]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-sm rounded-full",
  md: "h-12 px-5 text-sm rounded-full",
  lg: "h-[52px] px-6 text-[15px] rounded-full",
  icon: "h-11 w-11 rounded-full",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "relative inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.01em] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      <span className={cn(loading && "opacity-90")}>{children}</span>
    </button>
  );
}
