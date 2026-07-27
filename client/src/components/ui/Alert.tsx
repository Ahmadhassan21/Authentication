"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

type AlertProps = {
  tone?: "error" | "success" | "info";
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function Alert({ tone = "error", title, children, className }: AlertProps) {
  const styles = {
    error: "border-[rgba(255,107,122,0.25)] bg-[rgba(255,107,122,0.12)] text-[#ffb0b8]",
    success: "border-[rgba(61,214,140,0.25)] bg-[rgba(61,214,140,0.12)] text-[#9af0c4]",
    info: "border-white/12 bg-white/[0.05] text-white/75",
  };

  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        className={cn(
          "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm",
          styles[tone],
          className
        )}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0 opacity-90" />
        <div className="space-y-0.5">
          {title ? <p className="font-medium text-white/95">{title}</p> : null}
          <div className="leading-relaxed">{children}</div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
