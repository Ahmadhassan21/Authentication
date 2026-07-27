"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { OtpInput } from "@/components/ui/OtpInput";
import { LoadingScreen } from "@/components/ui/Spinner";
import { authApi } from "@/lib/api";
import { getErrorMessage } from "@/lib/form";

function VerifyOtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const fromQuery = params.get("email");
    const stored = sessionStorage.getItem("aura_verify_email");
    const debug = sessionStorage.getItem("aura_debug_otp");
    const emailSent = sessionStorage.getItem("aura_email_sent") === "1";
    setEmail(fromQuery || stored || "");

    if (emailSent) {
      setInfo("We sent a 6-digit code to your email. Check inbox and spam.");
    } else if (debug) {
      setInfo(
        `Email is not configured yet, so use this development code: ${debug}`
      );
    }
  }, [params]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.verifyOtp({ email, otp });
      sessionStorage.removeItem("aura_debug_otp");
      sessionStorage.removeItem("aura_email_sent");
      router.replace("/login?verified=1");
    } catch (err) {
      setError(getErrorMessage(err, "Invalid verification code"));
    } finally {
      setLoading(false);
    }
  }

  async function onResend() {
    setError("");
    setResending(true);
    try {
      const data = await authApi.resendOtp(email);
      if (data.otp.emailSent) {
        sessionStorage.setItem("aura_email_sent", "1");
        sessionStorage.removeItem("aura_debug_otp");
        setInfo("A new code has been sent to your email.");
      } else if (data.otp.debugOtp) {
        sessionStorage.setItem("aura_debug_otp", data.otp.debugOtp);
        sessionStorage.setItem("aura_email_sent", "0");
        setInfo(
          `Email is not configured yet, so use this development code: ${data.otp.debugOtp}`
        );
      } else {
        setInfo("If the account exists, a new code has been sent.");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Unable to resend code"));
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthShell>
      <GlassCard
        title="Verify Email"
        subtitle={
          email
            ? `Enter the 6-digit code sent to ${email}.`
            : "Enter the 6-digit code from your email."
        }
      >
        <form onSubmit={onSubmit} className="space-y-5">
          {error ? <Alert>{error}</Alert> : null}
          {info ? <Alert tone="info">{info}</Alert> : null}
          <OtpInput value={otp} onChange={setOtp} />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={loading}
            disabled={otp.length !== 6 || !email}
          >
            Verify
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            loading={resending}
            onClick={onResend}
            disabled={!email}
          >
            Resend code
          </Button>
          <p className="pt-1 text-center text-sm text-white/75">
            Wrong email?{" "}
            <Link href="/register" className="font-semibold text-white hover:underline">
              Start over
            </Link>
          </p>
        </form>
      </GlassCard>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading verification" />}>
      <VerifyOtpForm />
    </Suspense>
  );
}
