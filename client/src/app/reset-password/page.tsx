"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { OtpInput } from "@/components/ui/OtpInput";
import { LoadingScreen } from "@/components/ui/Spinner";
import { authApi } from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/form";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fromQuery = params.get("email");
    const stored = sessionStorage.getItem("aura_reset_email");
    const debug = sessionStorage.getItem("aura_reset_debug_otp");
    setEmail(fromQuery || stored || "");
    if (debug) setInfo(`Dev OTP: ${debug}`);
  }, [params]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp, password });
      sessionStorage.removeItem("aura_reset_debug_otp");
      router.replace("/login?reset=1");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Unable to reset password"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <GlassCard
        title="Reset Password"
        subtitle="Enter the code and choose a new password."
      >
        <form onSubmit={onSubmit} className="space-y-4">
          {error ? <Alert>{error}</Alert> : null}
          {info ? <Alert tone="info">{info}</Alert> : null}
          <OtpInput value={otp} onChange={setOtp} error={fieldErrors.otp} />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            hint="At least 8 characters with a letter and a number"
            required
          />
          <Button
            type="submit"
            size="lg"
            className="mt-2 w-full"
            loading={loading}
            disabled={otp.length !== 6 || !email}
          >
            Update password
          </Button>
          <p className="pt-3 text-center text-sm text-white/75">
            <Link href="/forgot-password" className="font-semibold text-white hover:underline">
              Request a new code
            </Link>
          </p>
        </form>
      </GlassCard>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading reset" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
