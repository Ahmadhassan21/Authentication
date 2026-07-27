"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

type GlassCardProps = {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
};

export function GlassCard({ children, className, title, subtitle }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "glass-panel relative w-full overflow-hidden rounded-[28px] px-7 py-9 sm:px-9 sm:py-10",
        className
      )}
    >
      <div className="relative z-10">
        {title ? (
          <div className="mb-8 space-y-2 text-center">
            <h1 className="text-[2rem] font-semibold tracking-[-0.03em] text-white">
              {title}
            </h1>
            {subtitle ? (
              <p className="text-sm leading-relaxed text-white/65">{subtitle}</p>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </motion.div>
  );
}
