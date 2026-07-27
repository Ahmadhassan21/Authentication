"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Lock, Mail, User } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/lib/api";
import { getErrorMessage, getFieldErrors } from "@/lib/form";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validateLocally() {
    const next: Record<string, string> = {};
    const cleanUsername = username.trim().replace(/\s+/g, " ");

    if (cleanUsername.length < 3) {
      next.username = "Username must be at least 3 characters";
    } else if (!/^[a-zA-Z0-9]+(?:[ _-][a-zA-Z0-9]+)*$/.test(cleanUsername)) {
      next.username =
        "Username can contain letters, numbers, spaces, hyphens, and underscores";
    }

    if (!email.trim()) {
      next.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address";
    }

    if (password.length < 8) {
      next.password = "Password must be at least 8 characters";
    } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      next.password = "Password must contain a letter and a number";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!validateLocally()) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.register({
        username: username.trim().replace(/\s+/g, " "),
        email: email.trim(),
        password,
      });
      sessionStorage.setItem("aura_verify_email", data.user.email);
      if (data.otp.emailSent) {
        sessionStorage.setItem("aura_email_sent", "1");
        sessionStorage.removeItem("aura_debug_otp");
      } else if (data.otp.debugOtp) {
        sessionStorage.setItem("aura_email_sent", "0");
        sessionStorage.setItem("aura_debug_otp", data.otp.debugOtp);
      }
      router.push(`/verify-otp?email=${encodeURIComponent(data.user.email)}`);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Unable to create account"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <GlassCard
        title="Register"
        subtitle="Create your account and verify your email to continue."
      >
        <form onSubmit={onSubmit} className="space-y-4">
          {error ? <Alert>{error}</Alert> : null}
          <Input
            label="Username"
            autoComplete="username"
            icon={User}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (fieldErrors.username) {
                setFieldErrors((prev) => ({ ...prev, username: "" }));
              }
            }}
            error={fieldErrors.username}
            hint="Letters, numbers, spaces, hyphens, and underscores allowed"
            required
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            icon={Mail}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
            error={fieldErrors.email}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            error={fieldErrors.password}
            hint="At least 8 characters with a letter and a number"
            required
          />
          <Button type="submit" size="lg" className="mt-2 w-full" loading={loading}>
            Submit
          </Button>
          <p className="pt-3 text-center text-sm text-white/75">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-white hover:underline">
              Login
            </Link>
          </p>
        </form>
      </GlassCard>
    </AuthShell>
  );
}
