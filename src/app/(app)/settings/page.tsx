"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { RefreshCw, Unlink, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Github } from "@/components/icons/github";

type GHStatus = {
  connected: boolean;
  login?: string;
  avatarUrl?: string;
  scope?: string;
  stale?: boolean;
};

function GitHubCard() {
  const [status, setStatus] = useState<GHStatus | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetch("/api/github/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ connected: false }));
  }, []);

  useEffect(load, [load]);

  const disconnect = async () => {
    setBusy(true);
    await fetch("/api/github/status", { method: "DELETE" });
    setBusy(false);
    load();
  };

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-start gap-3 p-4">
        <div className="size-9 rounded-xl bg-foreground/10 flex items-center justify-center shrink-0">
          <Github className="size-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-[14px]">GitHub</p>
          <p className="text-[12px] text-muted-foreground mt-0.5">
            Verbinde deinen Account, um Projekte mit einem Repository zu verknüpfen.
          </p>
        </div>
      </div>

      <div className="border-t border-border px-4 py-3">
        {status === null ? (
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <RefreshCw className="size-3.5 animate-spin" />
            Status wird geladen…
          </div>
        ) : status.connected ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar className="size-7">
                <AvatarImage src={status.avatarUrl} alt={status.login ?? "GitHub"} />
                <AvatarFallback>{status.login?.charAt(0)?.toUpperCase() ?? "G"}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-[13px] font-medium truncate">{status.login}</p>
                <p className="flex items-center gap-1 text-[11px] text-emerald-500">
                  <CheckCircle2 className="size-3" />
                  Verbunden
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={disconnect} disabled={busy}>
              {busy ? <RefreshCw className="size-3.5 animate-spin" /> : <Unlink className="size-3.5" />}
              Trennen
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] text-muted-foreground">
              {status.stale ? "Zugriff abgelaufen – bitte neu verbinden." : "Nicht verbunden."}
            </p>
            {/* Full navigation, not client-side routing: this route redirects to GitHub. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/api/auth/github?returnTo=/settings">
              <Button size="sm" className="gap-1.5">
                <Github className="size-3.5" />
                Mit GitHub verbinden
              </Button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-24">
        <RefreshCw className="size-5 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
        <AlertCircle className="size-6 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Bitte melde dich an, um deine Einstellungen zu sehen.</p>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-2xl mx-auto px-4 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Einstellungen</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Dein Profil und verbundene Dienste.
        </p>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Profil
        </p>
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
          <Avatar className="size-10">
            <AvatarImage src={session.user?.image ?? undefined} alt={session.user?.name ?? "User"} />
            <AvatarFallback>{session.user?.name?.charAt(0)?.toUpperCase() ?? "U"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-medium text-[14px] truncate">{session.user?.name}</p>
            <p className="text-[12px] text-muted-foreground truncate">{session.user?.email}</p>
          </div>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Verbindungen
        </p>
        <GitHubCard />
      </div>
    </div>
  );
}
