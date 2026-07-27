"use client";

import { cn } from "@/lib/cn";

type AuthShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function AuthShell({ children, className }: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1920&q=80)",
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,12,20,0.55)_0%,rgba(8,12,20,0.62)_45%,rgba(8,12,20,0.78)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.35)_100%)]" />

      <div
        className={cn(
          "relative z-10 mx-auto flex min-h-screen w-full max-w-[440px] items-center justify-center px-5 py-10",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
