"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { Lock, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { useAuth } from "@/components/auth/AuthProvider";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { LoadingScreen } from "@/components/ui/Spinner";
import { getErrorMessage, getFieldErrors } from "@/lib/form";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const successMessage = params.get("verified")
    ? "Email verified. You can sign in now."
    : params.get("reset")
      ? "Password updated. Sign in with your new password."
      : "";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);
    try {
      await login(email.trim(), password);
      if (!remember) {
        // Access token stays in memory either way; refresh cookie is httpOnly.
      }
      router.replace("/dashboard");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Unable to sign in"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <GlassCard title="Login">
        <form onSubmit={onSubmit} className="space-y-4">
          {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}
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
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            required
          />

          <div className="flex items-center justify-between px-1 pt-1 text-sm text-white/80">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-white/40 bg-transparent"
              />
              Remember Me
            </label>
            <Link href="/forgot-password" className="transition hover:text-white">
              Forgot Password?
            </Link>
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>
            Submit
          </Button>

          <p className="pt-3 text-center text-sm text-white/75">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-white hover:underline">
              Register
            </Link>
          </p>
        </form>
      </GlassCard>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading sign in" />}>
      <LoginForm />
    </Suspense>
  );
}
