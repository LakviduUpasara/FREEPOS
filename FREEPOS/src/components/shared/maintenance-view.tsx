"use client";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MAINTENANCE_CONFIG } from "@/config/maintenance";
import { Clock, RefreshCw, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { useState } from "react";

const STATUS_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Data Protected",
    description: "All records & inventory remain safe",
  },
  {
    icon: Sparkles,
    title: "Active Updates",
    description: "New features & refinements underway",
  },
  {
    icon: Clock,
    title: "Back Shortly",
    description: "Service will resume once ready",
  },
] as const;

export function MaintenanceView() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  function handleRefresh() {
    setIsRefreshing(true);
    window.location.reload();
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-50 via-background to-slate-100 dark:from-zinc-950 dark:via-background dark:to-blue-950/20">
      {/* Subtle decorative background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:28px_28px] opacity-40"
      />

      {/* Minimal Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Wrench className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {MAINTENANCE_CONFIG.appName}
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main Centered Maintenance Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-xl shadow-black/5 backdrop-blur-xl dark:bg-card/80 dark:shadow-black/30">
          {/* Subtle top accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-primary via-cyan-500 to-primary" />

          <div className="flex flex-col items-center px-6 py-10 text-center sm:px-12 sm:py-12">
            {/* Status Badge */}
            <Badge
              variant="secondary"
              className="mb-6 gap-2 border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              {MAINTENANCE_CONFIG.badge}
            </Badge>

            {/* Centerpiece Icon */}
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs">
              <Wrench className="h-8 w-8" />
            </div>

            {/* Title & Message */}
            <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {MAINTENANCE_CONFIG.title}
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {MAINTENANCE_CONFIG.message}
            </p>

            {/* Reassurance Highlights */}
            <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
              {STATUS_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col items-center rounded-xl border border-border/70 bg-muted/40 p-4 text-center"
                  >
                    <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-background text-primary shadow-xs">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-semibold text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                  </div>
                );
              })}
            </div>

            {/* Action Button */}
            <div className="mt-8 flex items-center justify-center">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="gap-2 rounded-xl px-6"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                {isRefreshing ? "Checking status..." : "Check Again"}
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 px-6 py-5 text-center text-xs text-muted-foreground">
        {MAINTENANCE_CONFIG.appName} &middot; Under Active Development
      </footer>
    </div>
  );
}
