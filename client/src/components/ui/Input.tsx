"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
};

export function Input({
  label,
  error,
  hint,
  icon: Icon,
  className,
  type = "text",
  id,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          placeholder={label}
          aria-label={label}
          className={cn(
            "h-12 w-full rounded-full border bg-white/8 px-5 text-[15px] text-white outline-none transition-all duration-300",
            "border-white/35 placeholder:text-white/55",
            "hover:border-white/50 hover:bg-white/10",
            "focus:border-white/70 focus:bg-white/12 focus:shadow-[0_0_0_4px_rgba(255,255,255,0.08)]",
            error && "border-[#ff8d98]/70 focus:border-[#ff8d98] focus:shadow-[0_0_0_4px_rgba(255,141,152,0.12)]",
            (isPassword || Icon) && "pr-12",
            className
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-white/70 transition hover:text-white"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : Icon ? (
          <Icon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-white/70" />
        ) : null}
      </div>
      {error ? <p className="px-4 text-sm text-[#ffb0b8]">{error}</p> : null}
      {!error && hint ? <p className="px-4 text-sm text-white/45">{hint}</p> : null}
    </div>
  );
}
