"use client";

import Link from "next/link";
import { TimerReset } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function SessionExpiredPage() {
  return (
    <AuthShell>
      <GlassCard
        title="Session expired"
        subtitle="For your security, this session has ended. Sign in again to continue."
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <TimerReset className="h-6 w-6 text-white" />
          </div>
          <Link href="/login" className="w-full">
            <Button className="h-12 w-full">Sign in again</Button>
          </Link>
        </div>
      </GlassCard>
    </AuthShell>
  );
}
