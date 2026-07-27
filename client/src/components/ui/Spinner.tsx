"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <motion.div
      className={cn(
        "h-10 w-10 rounded-full border-2 border-white/15 border-t-[#8ec5ff]",
        className
      )}
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
    />
  );
}

export function LoadingScreen({ label = "Preparing your workspace" }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="flex flex-col items-center gap-5 text-center">
        <Spinner />
        <div className="space-y-1">
          <p className="text-sm tracking-[0.18em] text-white/40 uppercase">Aura</p>
          <p className="text-white/75">{label}</p>
        </div>
      </div>
    </div>
  );
}
