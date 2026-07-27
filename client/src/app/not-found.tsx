"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function NotFound() {
  return (
    <AuthShell>
      <GlassCard title="Page not found" subtitle="This page has moved or never existed.">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <Compass className="h-6 w-6 text-white" />
          </div>
          <p className="text-[4rem] leading-none font-semibold tracking-[-0.06em] text-white/90">
            404
          </p>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link href="/login" className="w-full">
              <Button className="h-12 w-full">Back to login</Button>
            </Link>
            <Link href="/dashboard" className="w-full">
              <Button variant="secondary" className="h-12 w-full">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </GlassCard>
    </AuthShell>
  );
}
