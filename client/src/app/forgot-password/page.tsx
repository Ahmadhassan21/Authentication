"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/form";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);
    try {
      const data = await authApi.forgotPassword(email.trim());
      sessionStorage.setItem("aura_reset_email", email.trim().toLowerCase());
      if (data.otp.emailSent) {
        sessionStorage.setItem("aura_email_sent", "1");
        sessionStorage.removeItem("aura_reset_debug_otp");
      } else if (data.otp.debugOtp) {
        sessionStorage.setItem("aura_email_sent", "0");
        sessionStorage.setItem("aura_reset_debug_otp", data.otp.debugOtp);
      }
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Unable to start password reset"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <GlassCard
        title="Forgot Password"
        subtitle="Enter your email and we will send a reset code."
      >
        <form onSubmit={onSubmit} className="space-y-4">
          {error ? <Alert>{error}</Alert> : null}
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            required
          />
          <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>
            Send reset code
          </Button>
          <p className="pt-3 text-center text-sm text-white/75">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-white hover:underline">
              Login
            </Link>
          </p>
        </form>
      </GlassCard>
    </AuthShell>
  );
}
