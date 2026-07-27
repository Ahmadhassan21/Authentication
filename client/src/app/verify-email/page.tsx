"use client";

import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function VerifyEmailPage() {
  return (
    <AuthShell>
      <GlassCard title="Check your inbox" subtitle="We sent a verification code to confirm your email.">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <MailCheck className="h-6 w-6 text-white" />
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-white/70">
            Open your email, copy the 6-digit code, then continue verification to unlock sign in.
          </p>
          <div className="flex w-full flex-col gap-3">
            <Link href="/verify-otp" className="w-full">
              <Button className="h-12 w-full">Enter verification code</Button>
            </Link>
            <Link href="/login" className="w-full">
              <Button variant="ghost" className="w-full">
                Back to login
              </Button>
            </Link>
          </div>
        </div>
      </GlassCard>
    </AuthShell>
  );
}
