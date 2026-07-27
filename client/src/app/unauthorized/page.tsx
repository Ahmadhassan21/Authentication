"use client";

import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";

export default function UnauthorizedPage() {
  return (
    <AuthShell>
      <GlassCard
        title="Unauthorized"
        subtitle="You do not have permission to view this resource."
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(255,107,122,0.35)] bg-[rgba(255,107,122,0.15)]">
            <ShieldOff className="h-6 w-6 text-[#ffb0b8]" />
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link href="/dashboard" className="w-full">
              <Button variant="secondary" className="h-12 w-full">
                Dashboard
              </Button>
            </Link>
            <Link href="/login" className="w-full">
              <Button className="h-12 w-full">Login</Button>
            </Link>
          </div>
        </div>
      </GlassCard>
    </AuthShell>
  );
}
