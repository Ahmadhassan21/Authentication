"use client";

import { useEffect, useState } from "react";
import { LogOut, MonitorSmartphone, ShieldCheck, Trash2 } from "lucide-react";
import { RequireAuth, useAuth } from "@/components/auth/AuthProvider";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { authApi, type Session } from "@/lib/api";
import { formatDevice, formatIp } from "@/lib/device";
import { getErrorMessage } from "@/lib/form";

function DashboardContent() {
  const { user, logout, logoutAll } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSessions() {
    setError("");
    try {
      const data = await authApi.sessions();
      setSessions(data.sessions);
      setCurrentSessionId(data.currentSessionId);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load sessions"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSessions();
  }, []);

  async function revoke(sessionId: string) {
    setError("");
    try {
      await authApi.revokeSession(sessionId);
      if (sessionId === currentSessionId) {
        await logout();
        return;
      }
      await loadSessions();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to revoke session"));
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1920&q=80)",
        }}
      />
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-5 py-10 sm:px-8">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm tracking-[0.18em] text-white/50 uppercase">Aura</p>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            Welcome, {user?.username}
          </h1>
          <p className="mt-2 text-white/65">{user?.email}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="secondary" onClick={() => void logout()}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
            <Button variant="danger" onClick={() => void logoutAll()}>
              Sign out all devices
            </Button>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <GlassCard className="px-6 py-6 sm:px-7 sm:py-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-medium tracking-[-0.02em] text-white">
                  Account
                </h2>
                <p className="text-sm text-white/55">Your profile status</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-white/75">
              <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/8 px-4 py-3">
                <span>Email verified</span>
                <span className="text-[#9af0c4]">{user?.isVerified ? "Yes" : "No"}</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/8 px-4 py-3">
                <span>Role</span>
                <span className="capitalize text-white">{user?.role}</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="px-6 py-6 sm:px-7 sm:py-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <MonitorSmartphone className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-medium tracking-[-0.02em] text-white">
                  Active devices
                </h2>
                <p className="text-sm text-white/55">Where you are currently signed in</p>
              </div>
            </div>

            {error ? <Alert className="mb-4">{error}</Alert> : null}

            <div className="space-y-3">
              {loading ? (
                <p className="text-sm text-white/55">Loading devices…</p>
              ) : sessions.length === 0 ? (
                <p className="text-sm text-white/55">No active devices.</p>
              ) : (
                sessions.map((session) => {
                  const isCurrent = session._id === currentSessionId;
                  return (
                    <div
                      key={session._id}
                      className="rounded-2xl border border-white/15 bg-white/8 px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm text-white">
                            {formatDevice(session.userAgent)}
                          </p>
                          <p className="mt-1 text-xs text-white/45">
                            {formatIp(session.ip)}
                            {isCurrent ? " · This device" : " · Other device"}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label="Remove device session"
                          onClick={() => void revoke(session._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
