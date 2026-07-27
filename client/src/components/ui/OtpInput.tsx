"use client";

import { cn } from "@/lib/cn";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string;
  disabled?: boolean;
};

export function OtpInput({
  value,
  onChange,
  length = 6,
  error,
  disabled,
}: OtpInputProps) {
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  function updateAt(index: number, char: string) {
    const next = digits.slice();
    next[index] = char;
    onChange(next.join("").slice(0, length));
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-2 sm:gap-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            value={digit}
            aria-label={`Digit ${index + 1}`}
            className={cn(
              "h-12 w-11 rounded-full border bg-white/8 text-center text-lg font-medium text-white outline-none transition-all duration-300 sm:w-12",
              "border-white/35 hover:border-white/50 focus:border-white/70 focus:shadow-[0_0_0_4px_rgba(255,255,255,0.08)]",
              error && "border-[#ff8d98]/70"
            )}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              if (!raw) {
                updateAt(index, "");
                return;
              }
              updateAt(index, raw.slice(-1));
              const next = e.target.parentElement?.querySelectorAll("input")[index + 1];
              if (next instanceof HTMLInputElement) next.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[index] && index > 0) {
                const prev = e.currentTarget.parentElement?.querySelectorAll("input")[index - 1];
                if (prev instanceof HTMLInputElement) prev.focus();
              }
            }}
            onPaste={(e) => {
              e.preventDefault();
              const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
              if (pasted) onChange(pasted);
            }}
          />
        ))}
      </div>
      {error ? <p className="text-sm text-[#ff8d98]">{error}</p> : null}
    </div>
  );
}
